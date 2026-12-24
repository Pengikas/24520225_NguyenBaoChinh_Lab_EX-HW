import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  createWebDevMcpServer,
  THREE_TOOL_PERMISSION_CONTRACT,
} from './createServer.js';
import { parseA11ySnapshot } from '../tools/auditWcag.js';
import { ToolLoopAgent, isStepCount } from '../agent/toolLoopAgent.js';
import {
  listPatchProposals,
  resolvePatchProposal,
} from '../tools/proposeA11yPatch.js';
import { runScanEnvSecrets } from '../tools/scanEnvSecrets.js';
import { runAuditWcagRoute } from '../tools/auditWcagRoute.js';
import { logStderr } from '../utils/logger.js';

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 4100);

/**
 * YÊU CẦU BẮT BUỘC: Transport Security Compliance — Validate Origin header against 127.0.0.1
 */
export function validateLoopbackOrigin(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (!origin) {
    // Cho phép CLI / server-to-server không có Origin header khi bind chặt trên 127.0.0.1
    next();
    return;
  }

  try {
    const parsed = new URL(origin);
    const isLoopback = parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';
    if (!isLoopback) {
      logStderr('WARN', 'Security:Origin', 'Blocked cross-origin MCP request', { origin });
      res.status(403).json({
        error: 'FORBIDDEN_ORIGIN',
        message: `Origin "${origin}" rejected. Streamable HTTP MCP accepts 127.0.0.1 / localhost origins only.`,
      });
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, mcp-session-id');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  } catch {
    res.status(403).json({ error: 'INVALID_ORIGIN', message: 'Malformed Origin header.' });
  }
}

export function createHttpApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Phục vụ trang Demo Flawed Fixture để Playwright audit & patch trực tiếp
  app.get('/demo/flawed', (_req, res) => {
    res.sendFile(path.resolve(process.cwd(), 'demo-fixtures/flawed-card.html'));
  });

  // Phục vụ Web QA Agent Dashboard UI
  app.use('/', express.static(path.resolve(process.cwd(), 'public')));

  // Streamable HTTP MCP Endpoint (/mcp) — BẮT BUỘC đi qua validateLoopbackOrigin
  app.post('/mcp', validateLoopbackOrigin, async (req, res) => {
    const server = createWebDevMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    res.on('close', () => {
      void transport.close();
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  });

  // QA Console REST endpoints phục vụ chụp UI Screenshot & Chrome DevTools Evidence
  app.get('/api/governance', validateLoopbackOrigin, (_req, res) => {
    res.json({
      protocol: 'MCP 2026-07-28',
      mcpServerVersion: '2.0.0',
      boundHost: HOST,
      port: PORT,
      tools: THREE_TOOL_PERMISSION_CONTRACT,
      stopWhen: 'isStepCount(15)',
      toolApproval: { propose_a11y_patch: 'user-approval' },
      pendingProposals: listPatchProposals(),
    });
  });

  app.post('/api/tools/scan-secrets', validateLoopbackOrigin, async (req, res) => {
    const result = await runScanEnvSecrets({
      targetDir: String(req.body?.targetDir || '.'),
      includeEnvCheck: true,
    });
    res.json(result);
  });

  app.post('/api/tools/audit-wcag', validateLoopbackOrigin, async (req, res) => {
    const result = await runAuditWcagRoute({
      url: String(req.body?.url || `http://${HOST}:${PORT}/demo/flawed`),
      waitMs: 300,
    });
    const snapshotIssues = parseA11ySnapshot(result.ariaTreeSnapshot);
    res.json({
      readOnlyHint: true,
      content: [{ type: 'text', text: JSON.stringify(result.violations) }],
      structuredContent: {
        url: result.url,
        pageTitle: result.pageTitle,
        passed: result.passed,
        violationCount: result.violationCount,
        violations: result.violations,
        snapshotIssuesCount: snapshotIssues.length,
        ariaTreeSnapshot: result.ariaTreeSnapshot,
      },
    });
  });

  app.post('/api/agent/run', validateLoopbackOrigin, async (req, res) => {
    const agent = new ToolLoopAgent({
      stopWhen: isStepCount(15),
      maxStepsLabel: 'isStepCount(15)',
      toolApproval: { propose_a11y_patch: 'user-approval' },
    });
    const report = await agent.runQaWorkflow({
      targetDir: String(req.body?.targetDir || '.'),
      targetUrl: String(req.body?.targetUrl || `http://${HOST}:${PORT}/demo/flawed`),
      targetFileToPatch: String(req.body?.targetFileToPatch || 'demo-fixtures/flawed-card.html'),
      simulateInfiniteSteps: Boolean(req.body?.simulateInfiniteSteps),
    });
    res.json(report);
  });

  app.post('/api/patches/:proposalId/decision', validateLoopbackOrigin, async (req, res) => {
    const decision = req.body?.decision === 'approve' ? 'approve' : 'reject';
    const resolved = await resolvePatchProposal(String(req.params.proposalId), decision);
    res.json(resolved);
  });

  // Error handler returning structured JSON payloads for Express 5 async rejections
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : String(err);
    logStderr('ERROR', 'MCP:HTTP', 'Unhandled request error', { message });
    if (res.headersSent) return;
    res.status(500).json({ error: 'INTERNAL_ERROR', message });
  });

  return app;
}

const isMainModule =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1]!)).href;

if (isMainModule) {
  const app = createHttpApp();
  app.listen(PORT, HOST, () => {
    logStderr('INFO', 'MCP:HTTP', `Streamable HTTP MCP + QA Console listening on http://${HOST}:${PORT}`);
    logStderr('INFO', 'MCP:HTTP', `MCP endpoint: POST http://${HOST}:${PORT}/mcp (127.0.0.1 Origin Guard active)`);
  });
}
