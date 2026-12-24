import { runScanEnvSecrets, type ScanEnvSecretsInput } from '../tools/scanEnvSecrets.js';
import { runAuditWcagRoute, type AuditWcagRouteInput } from '../tools/auditWcagRoute.js';
import {
  createA11yPatchProposal,
  resolvePatchProposal,
  type ProposeA11yPatchInput,
} from '../tools/proposeA11yPatch.js';
import { logStderr } from '../utils/logger.js';

export type ApprovalMode = 'auto' | 'user-approval';
export type StopCondition = (stepCount: number) => boolean;

/**
 * YÊU CẦU BẮT BUỘC: Strict termination predicate `stopWhen: isStepCount(15)`
 */
export function isStepCount(maxSteps: number): StopCondition {
  return (stepCount: number) => stepCount >= maxSteps;
}

export interface AgentStepRecord {
  step: number;
  toolName: 'scan_env_secrets' | 'audit_wcag_route' | 'propose_a11y_patch';
  mutating: boolean;
  approvalPolicy: ApprovalMode;
  status: 'COMPLETED' | 'AWAITING_USER_APPROVAL' | 'REJECTED_BY_USER' | 'STOPPED_BY_BOUND';
  summary: string;
  output: unknown;
  timestamp: string;
}

export interface ToolLoopAgentConfig {
  stopWhen: StopCondition;
  maxStepsLabel: string;
  toolApproval: {
    propose_a11y_patch: 'user-approval';
  };
  onApprovalRequest?: (proposal: {
    proposalId: string;
    filePath: string;
    unifiedDiff: string;
    changesDetected: string[];
  }) => Promise<'approve' | 'reject' | 'defer'>;
}

export interface QaRunRequest {
  targetDir: string;
  targetUrl: string;
  targetFileToPatch: string;
  simulateInfiniteSteps?: boolean; // Dùng để chứng minh stopWhen: isStepCount(15) chặn vòng lặp vô hạn
}

export interface QaRunReport {
  runId: string;
  governance: {
    stopWhen: string;
    toolApproval: { propose_a11y_patch: 'user-approval' };
  };
  terminatedReason: 'GOAL_COMPLETED' | 'AWAITING_HUMAN_APPROVAL' | 'STEP_LIMIT_REACHED';
  stepsExecuted: number;
  trace: AgentStepRecord[];
  pendingProposalId: string | null;
}

export class ToolLoopAgent {
  private readonly config: ToolLoopAgentConfig;

  constructor(config: ToolLoopAgentConfig) {
    this.config = config;
  }

  public async runQaWorkflow(req: QaRunRequest): Promise<QaRunReport> {
    const runId = `run_${Date.now()}`;
    const trace: AgentStepRecord[] = [];
    let step = 0;
    let pendingProposalId: string | null = null;

    logStderr('INFO', 'ToolLoopAgent', `Starting QA workflow ${runId}`, {
      stopWhen: this.config.maxStepsLabel,
      toolApproval: this.config.toolApproval,
    });

    // Chế độ kiểm thử giới hạn vòng lặp (chứng minh dừng chính xác tại step 15)
    if (req.simulateInfiniteSteps) {
      while (!this.config.stopWhen(step)) {
        step += 1;
        const scan = await runScanEnvSecrets({
          targetDir: req.targetDir,
          includeEnvCheck: false,
        });
        trace.push({
          step,
          toolName: 'scan_env_secrets',
          mutating: false,
          approvalPolicy: 'auto',
          status: 'COMPLETED',
          summary: `Bounded loop probe step ${step}/15 (scanned ${scan.scannedFiles} files)`,
          output: { scannedFiles: scan.scannedFiles, findingsCount: scan.findingsCount },
          timestamp: new Date().toISOString(),
        });
      }
      return {
        runId,
        governance: {
          stopWhen: this.config.maxStepsLabel,
          toolApproval: this.config.toolApproval,
        },
        terminatedReason: 'STEP_LIMIT_REACHED',
        stepsExecuted: step,
        trace,
        pendingProposalId: null,
      };
    }

    // STEP 1: Tool 1 — scan_env_secrets (Read-Only)
    if (this.config.stopWhen(step)) {
      return this.buildLimitReport(runId, step, trace);
    }
    step += 1;
    const secretArgs: ScanEnvSecretsInput = {
      targetDir: req.targetDir,
      includeEnvCheck: true,
    };
    const secretReport = await runScanEnvSecrets(secretArgs);
    trace.push({
      step,
      toolName: 'scan_env_secrets',
      mutating: false,
      approvalPolicy: 'auto',
      status: 'COMPLETED',
      summary: `Scanned ${secretReport.scannedFiles} files -> ${secretReport.findingsCount} secret/env findings (masked).`,
      output: secretReport,
      timestamp: new Date().toISOString(),
    });

    // STEP 2: Tool 2 — audit_wcag_route (Read-Only Playwright ARIA Tree)
    if (this.config.stopWhen(step)) {
      return this.buildLimitReport(runId, step, trace);
    }
    step += 1;
    const auditArgs: AuditWcagRouteInput = { url: req.targetUrl, waitMs: 300 };
    const wcagReport = await runAuditWcagRoute(auditArgs);
    trace.push({
      step,
      toolName: 'audit_wcag_route',
      mutating: false,
      approvalPolicy: 'auto',
      status: 'COMPLETED',
      summary: `Audited ${wcagReport.url} -> ${wcagReport.violationCount} WCAG 2.2 AA violations.`,
      output: wcagReport,
      timestamp: new Date().toISOString(),
    });

    // STEP 3: Tool 3 — propose_a11y_patch [MUTATING] -> BẮT BUỘC đi qua Human-in-the-Loop Gate!
    if (wcagReport.violationCount > 0 && req.targetFileToPatch) {
      if (this.config.stopWhen(step)) {
        return this.buildLimitReport(runId, step, trace);
      }
      step += 1;
      const patchArgs: ProposeA11yPatchInput = {
        filePath: req.targetFileToPatch,
        violationsSummary: wcagReport.violations.map((v) => `${v.wcagCriterion}: ${v.message}`),
      };

      const policy = this.config.toolApproval.propose_a11y_patch;
      const proposal = await createA11yPatchProposal(patchArgs);

      if (policy === 'user-approval') {
        const decision = this.config.onApprovalRequest
          ? await this.config.onApprovalRequest({
              proposalId: proposal.proposalId,
              filePath: proposal.filePath,
              unifiedDiff: proposal.unifiedDiff,
              changesDetected: proposal.changesDetected,
            })
          : 'defer';

        if (decision === 'approve' || decision === 'reject') {
          const resolved = await resolvePatchProposal(proposal.proposalId, decision);
          trace.push({
            step,
            toolName: 'propose_a11y_patch',
            mutating: true,
            approvalPolicy: 'user-approval',
            status: decision === 'approve' ? 'COMPLETED' : 'REJECTED_BY_USER',
            summary:
              decision === 'approve'
                ? `Developer APPROVED unified diff for ${resolved.filePath}; patch applied.`
                : `Developer REJECTED unified diff for ${resolved.filePath}; 0 files modified.`,
            output: resolved,
            timestamp: new Date().toISOString(),
          });
          return {
            runId,
            governance: {
              stopWhen: this.config.maxStepsLabel,
              toolApproval: this.config.toolApproval,
            },
            terminatedReason: 'GOAL_COMPLETED',
            stepsExecuted: step,
            trace,
            pendingProposalId: null,
          };
        }

        // Deferred for interactive Web UI approval
        pendingProposalId = proposal.proposalId;
        trace.push({
          step,
          toolName: 'propose_a11y_patch',
          mutating: true,
          approvalPolicy: 'user-approval',
          status: 'AWAITING_USER_APPROVAL',
          summary: `Paused before mutating ${proposal.filePath}. Awaiting explicit developer approval.`,
          output: proposal,
          timestamp: new Date().toISOString(),
        });

        return {
          runId,
          governance: {
            stopWhen: this.config.maxStepsLabel,
            toolApproval: this.config.toolApproval,
          },
          terminatedReason: 'AWAITING_HUMAN_APPROVAL',
          stepsExecuted: step,
          trace,
          pendingProposalId,
        };
      }
    }

    return {
      runId,
      governance: {
        stopWhen: this.config.maxStepsLabel,
        toolApproval: this.config.toolApproval,
      },
      terminatedReason: 'GOAL_COMPLETED',
      stepsExecuted: step,
      trace,
      pendingProposalId,
    };
  }

  private buildLimitReport(
    runId: string,
    stepsExecuted: number,
    trace: AgentStepRecord[]
  ): QaRunReport {
    return {
      runId,
      governance: {
        stopWhen: this.config.maxStepsLabel,
        toolApproval: this.config.toolApproval,
      },
      terminatedReason: 'STEP_LIMIT_REACHED',
      stepsExecuted,
      trace,
      pendingProposalId: null,
    };
  }
}
