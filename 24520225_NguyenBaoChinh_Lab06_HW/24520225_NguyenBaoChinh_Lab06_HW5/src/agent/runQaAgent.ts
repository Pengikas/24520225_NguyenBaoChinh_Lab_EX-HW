import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { ToolLoopAgent, isStepCount } from './toolLoopAgent.js';

async function main(): Promise<void> {
  const rl = readline.createInterface({ input, output });
  const targetUrl = process.argv[2] || 'http://127.0.0.1:4100/demo/flawed';
  const targetFile = process.argv[3] || 'demo-fixtures/flawed-card.html';

  const agent = new ToolLoopAgent({
    stopWhen: isStepCount(15),
    maxStepsLabel: 'isStepCount(15)',
    toolApproval: {
      propose_a11y_patch: 'user-approval',
    },
    onApprovalRequest: async (proposal) => {
      console.log('\n================ HUMAN-IN-THE-LOOP APPROVAL GATE ================');
      console.log(`Target File: ${proposal.filePath}`);
      console.log('Proposed Unified Diff:\n');
      console.log(proposal.unifiedDiff);
      const answer = await rl.question('Apply this accessibility patch to disk? (yes/no): ');
      return answer.trim().toLowerCase() === 'yes' ? 'approve' : 'reject';
    },
  });

  try {
    const report = await agent.runQaWorkflow({
      targetDir: '.',
      targetUrl,
      targetFileToPatch: targetFile,
    });
    console.log('\n=== ToolLoopAgent Execution Summary ===');
    console.log(JSON.stringify({
      runId: report.runId,
      governance: report.governance,
      terminatedReason: report.terminatedReason,
      stepsExecuted: report.stepsExecuted,
    }, null, 2));
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  process.stderr.write(`CLI Agent failed: ${String(err)}\n`);
  process.exit(1);
});
