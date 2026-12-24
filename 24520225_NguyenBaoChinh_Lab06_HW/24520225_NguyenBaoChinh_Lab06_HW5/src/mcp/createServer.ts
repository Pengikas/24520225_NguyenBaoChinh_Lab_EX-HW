import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  ScanEnvSecretsInputSchema,
  runScanEnvSecrets,
} from '../tools/scanEnvSecrets.js';
import { registerWcagTool } from '../tools/auditWcag.js';
import {
  ProposeA11yPatchInputSchema,
  createA11yPatchProposal,
} from '../tools/proposeA11yPatch.js';
import { logStderr } from '../utils/logger.js';

export interface ToolPermissionSpec {
  name: 'scan_env_secrets' | 'audit_wcag_route' | 'propose_a11y_patch';
  readOnlyHint: boolean;
  mutating: boolean;
  approval: 'auto' | 'user-approval';
  autonomousPolicy: string;
  scope: string;
}

export const THREE_TOOL_PERMISSION_CONTRACT: readonly ToolPermissionSpec[] = [
  {
    name: 'scan_env_secrets',
    readOnlyHint: true,
    mutating: false,
    approval: 'auto',
    autonomousPolicy: 'Can be invoked autonomously by agents without human prompts.',
    scope: 'Static AST & regex scan across .env, config, and source directories to detect leaked credentials.',
  },
  {
    name: 'audit_wcag_route',
    readOnlyHint: true,
    mutating: false,
    approval: 'auto',
    autonomousPolicy: 'Autonomous execution permitted.',
    scope: 'Connects to headless Playwright browser to capture live accessibility tree states.',
  },
  {
    name: 'propose_a11y_patch',
    readOnlyHint: false,
    mutating: true,
    approval: 'user-approval',
    autonomousPolicy: "BLOCKED from autonomous execution. Requires explicit toolApproval: 'user-approval'.",
    scope: 'Applies source code modifications and JSX/HTML refactors directly to repository files after human approval.',
  },
] as const;

export function createWebDevMcpServer(): McpServer {
  const server = new McpServer({
    name: 'mcp-dev-agent-v2',
    version: '2.0.0',
  });

  // Tool 1: scan_env_secrets — readOnlyHint: true (Autonomous permitted)
  server.registerTool(
    'scan_env_secrets',
    {
      title: 'Environment & Source Secret Scanner',
      description:
        'Static AST and regex scan across .env, config, and source directories to detect leaked credentials.',
      inputSchema: ScanEnvSecretsInputSchema.shape,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
      },
    },
    async (args) => {
      logStderr('INFO', 'MCP:Tool', 'Executing scan_env_secrets (readOnlyHint=true)', args);
      const result = await runScanEnvSecrets(ScanEnvSecretsInputSchema.parse(args));
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: { ...result },
      };
    }
  );

  // Tool 2: audit_wcag_route — readOnlyHint: true (Autonomous permitted, structuredContent)
  registerWcagTool(server);

  // Tool 3: propose_a11y_patch — readOnlyHint: false (BLOCKED without explicit user-approval)
  server.registerTool(
    'propose_a11y_patch',
    {
      title: 'Accessibility Unified Diff Patcher [MUTATING]',
      description:
        '[MUTATING] Analyzes accessibility flaws and generates a unified diff patch; BLOCKED from autonomous writes without explicit toolApproval: user-approval.',
      inputSchema: ProposeA11yPatchInputSchema.shape,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
      },
    },
    async (args) => {
      logStderr('WARN', 'MCP:Tool', 'Executing propose_a11y_patch (readOnlyHint=false, gated)', args);
      const proposal = await createA11yPatchProposal(ProposeA11yPatchInputSchema.parse(args));
      return {
        content: [{ type: 'text', text: JSON.stringify(proposal, null, 2) }],
        structuredContent: {
          ...proposal,
          autonomousPolicy: 'BLOCKED_UNTIL_USER_APPROVAL',
          readOnlyHint: false,
        },
      };
    }
  );

  return server;
}
