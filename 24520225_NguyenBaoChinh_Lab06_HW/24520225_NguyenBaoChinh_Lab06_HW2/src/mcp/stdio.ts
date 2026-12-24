import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createWebDevMcpServer } from './createServer.js';
import { logStderr } from '../utils/logger.js';

async function main(): Promise<void> {
  const server = createWebDevMcpServer();
  const transport = new StdioServerTransport();
  logStderr('INFO', 'MCP:Stdio', 'Starting Web-Dev MCP Server over stdio (all logs -> stderr)');
  await server.connect(transport);
  logStderr('INFO', 'MCP:Stdio', 'MCP Server connected and listening on stdio');
}

main().catch((err) => {
  logStderr('ERROR', 'MCP:Stdio', 'Fatal server error', {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
