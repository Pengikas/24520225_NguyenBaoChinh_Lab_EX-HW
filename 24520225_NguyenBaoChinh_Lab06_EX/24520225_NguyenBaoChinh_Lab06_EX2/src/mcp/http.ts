import 'dotenv/config';
import http from 'node:http';
import { NodeStreamableHTTPServerTransport, localhostHostValidation } from '@modelcontextprotocol/node';
import { logStderr } from './logger.js';
import { createWebDevAuditMcpServer } from './server.js';

const HOST = '127.0.0.1';
const PORT = Number(process.env.MCP_HTTP_PORT ?? 3030);

const ALLOWED_ORIGINS = new Set(
  (process.env.MCP_ALLOWED_ORIGINS ?? 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

const validateHost = localhostHostValidation();

function isOriginAllowed(originHeader: string | undefined): boolean {
  // Non-browser local CLI/MCP clients may omit Origin; when Origin is present, require exact allowlist match.
  if (!originHeader) return true;
  return ALLOWED_ORIGINS.has(originHeader);
}

const httpServer = http.createServer(async (req, res) => {
  const origin = req.headers.origin;

  // Streamable HTTP Security: Strict Origin header validation -> HTTP 403 on mismatch
  if (!isOriginAllowed(origin)) {
    logStderr('WARN', 'Rejected request due to Origin mismatch', { origin });
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Forbidden: Invalid Origin header' }));
    return;
  }

  // DNS rebinding protection: validate Host header against localhost / 127.0.0.1 / [::1]
  if (!validateHost(req, res)) {
    return;
  }

  const pathname = new URL(req.url ?? '/', `http://${HOST}:${PORT}`).pathname;
  if (pathname !== '/mcp') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found. Use /mcp endpoint.' }));
    return;
  }

  try {
    const server = createWebDevAuditMcpServer();
    const transport = new NodeStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless Streamable HTTP per request
    });

    await server.connect(transport);

    res.on('close', () => {
      void transport.close();
      void server.close();
    });

    await transport.handleRequest(req, res);
  } catch (err) {
    logStderr('ERROR', 'Error handling Streamable HTTP MCP request', {
      error: err instanceof Error ? err.message : String(err),
    });
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal MCP HTTP server error' }));
    }
  }
});

// Bind strictly to loopback 127.0.0.1 (never 0.0.0.0)
httpServer.listen(PORT, HOST, () => {
  logStderr('INFO', `Streamable HTTP MCP server listening on http://${HOST}:${PORT}/mcp`);
});
