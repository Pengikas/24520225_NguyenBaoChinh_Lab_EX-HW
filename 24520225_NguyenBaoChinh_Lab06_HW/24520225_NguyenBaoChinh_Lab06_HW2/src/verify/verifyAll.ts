import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createHttpApp } from '../mcp/httpServer.js';
import { ToolLoopAgent, isStepCount } from '../agent/toolLoopAgent.js';
import { runScanEnvSecrets } from '../tools/scanEnvSecrets.js';

async function main(): Promise<void> {
  // 1. Verify Tool 1: scan_env_secrets (AST + Regex)
  const scan = await runScanEnvSecrets({ targetDir: '.', includeEnvCheck: true });
  assert.ok(scan.findingsCount >= 3, 'Expected demo-fixtures/sample-config.ts findings');
  console.log(`✅ [1] scan_env_secrets PASS: scanned ${scan.scannedFiles} files, found ${scan.findingsCount} masked findings.`);

  // 2. Start Streamable HTTP server on ephemeral 127.0.0.1 port
  const app = createHttpApp();
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 4100;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 3. Verify Streamable HTTP Origin Guard (evil origin -> HTTP 403)
    const evilRes = await fetch(`${baseUrl}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    });
    assert.equal(evilRes.status, 403, 'Foreign Origin MUST be rejected with HTTP 403');
    console.log(`✅ [2] Transport Origin Security PASS: Origin https://evil.example -> HTTP ${evilRes.status}`);

    // 4. Verify ToolLoopAgent stopWhen: isStepCount(15)
    const boundedAgent = new ToolLoopAgent({
      stopWhen: isStepCount(15),
      maxStepsLabel: 'isStepCount(15)',
      toolApproval: { propose_a11y_patch: 'user-approval' },
    });
    const boundReport = await boundedAgent.runQaWorkflow({
      targetDir: '.',
      targetUrl: `${baseUrl}/demo/flawed`,
      targetFileToPatch: '',
      simulateInfiniteSteps: true,
    });
    assert.equal(boundReport.stepsExecuted, 15);
    assert.equal(boundReport.terminatedReason, 'STEP_LIMIT_REACHED');
    console.log(`✅ [3] Bounded Execution PASS: stopped at step ${boundReport.stepsExecuted} (${boundReport.terminatedReason}).`);

    // 5. Verify Tool 2 (Playwright WCAG Audit) + Tool 3 (propose_a11y_patch HITL REJECT -> 0 disk mutation)
    const fixturePath = path.resolve(process.cwd(), 'demo-fixtures/flawed-card.html');
    const beforeContent = await fs.readFile(fixturePath, 'utf8');

    const hitlAgent = new ToolLoopAgent({
      stopWhen: isStepCount(15),
      maxStepsLabel: 'isStepCount(15)',
      toolApproval: { propose_a11y_patch: 'user-approval' },
      onApprovalRequest: async (proposal) => {
        assert.ok(proposal.unifiedDiff.includes('@@'), 'Expected valid Unified Diff');
        return 'reject'; // Từ chối để chứng minh file không bị sửa
      },
    });
    const qaReport = await hitlAgent.runQaWorkflow({
      targetDir: '.',
      targetUrl: `${baseUrl}/demo/flawed`,
      targetFileToPatch: 'demo-fixtures/flawed-card.html',
    });
    const afterContent = await fs.readFile(fixturePath, 'utf8');
    assert.equal(beforeContent, afterContent, 'File MUST remain unmodified when user rejects patch');
    console.log(`✅ [4] Playwright WCAG Audit + HITL Rejection Gate PASS: ${qaReport.stepsExecuted} steps, 0 disk changes on reject.`);
  } finally {
    server.close();
  }

  // 6. Verify stdio transport logs exclusively to stderr (0 non-JSON bytes on stdout)
  const localTsx = path.resolve(process.cwd(), 'node_modules/.bin/tsx');
  await new Promise<void>((resolve, reject) => {
    const child = spawn(localTsx, ['src/mcp/stdio.ts'], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdoutBuf = '';
    let stderrBuf = '';
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(fallbackTimer);
      if (graceTimer) clearTimeout(graceTimer);
      child.kill('SIGTERM');
      try {
        assert.equal(stdoutBuf.trim(), '', 'stdio stdout MUST contain 0 log bytes');
        assert.ok(stderrBuf.includes('[MCP:Stdio]'), 'stdio logs MUST go to stderr');
        console.log('✅ [5] MCP stdio Transport Security PASS: 0 log bytes on stdout, all logs on stderr.');
        resolve();
      } catch (e) {
        reject(e);
      }
    };

    let graceTimer: ReturnType<typeof setTimeout> | null = null;
    const fallbackTimer = setTimeout(finish, 8000);

    child.stdout.on('data', (d: Buffer) => { stdoutBuf += d.toString(); });
    child.stderr.on('data', (d: Buffer) => {
      stderrBuf += d.toString();
      if (stderrBuf.includes('[MCP:Stdio]') && stderrBuf.includes('MCP Server connected') && !graceTimer) {
        graceTimer = setTimeout(finish, 400);
      }
    });
    child.on('error', (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(fallbackTimer);
      if (graceTimer) clearTimeout(graceTimer);
      reject(err);
    });
  });
}

main().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
