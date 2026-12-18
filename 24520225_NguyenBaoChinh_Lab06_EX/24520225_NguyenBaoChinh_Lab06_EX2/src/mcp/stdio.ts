import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { logStderr } from './logger.js';
import { createWebDevAuditMcpServer } from './server.js';

async function main(): Promise<void> {
  const server = createWebDevAuditMcpServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
  logStderr('INFO', 'Custom MCP Server running over stdio (stdout reserved strictly for JSON-RPC frames)');
}

main().catch((err: unknown) => {
  logStderr('ERROR', 'Fatal error starting stdio MCP server', {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
