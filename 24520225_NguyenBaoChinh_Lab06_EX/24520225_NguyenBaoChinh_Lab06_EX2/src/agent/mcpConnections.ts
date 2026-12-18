import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

export interface QaMcpClients {
  playwrightClient: Client;
  devtoolsClient: Client;
  auditClient: Client;
  closeAll: () => Promise<void>;
}

export async function connectQaMcpServers(customHttpUrl?: string): Promise<QaMcpClients> {
  // 1. Playwright MCP Server (@playwright/mcp -> browser_snapshot)
  const playwrightClient = new Client(
    { name: 'qa-agent-playwright', version: '1.0.0' },
    { capabilities: {} }
  );
  const playwrightTransport = new StdioClientTransport({
    command: 'npx',
    args: ['-y', '@playwright/mcp@latest', '--headless'],
  });
  await playwrightClient.connect(playwrightTransport);

  // 2. Chrome DevTools MCP Server (chrome-devtools-mcp -> LCP/INP traces, network waterfall, console errors)
  const devtoolsClient = new Client(
    { name: 'qa-agent-devtools', version: '1.0.0' },
    { capabilities: {} }
  );
  const devtoolsTransport = new StdioClientTransport({
    command: 'npx',
    args: ['-y', 'chrome-devtools-mcp@latest', '--headless'],
  });
  await devtoolsClient.connect(devtoolsTransport);

  // 3. Custom Web-Dev Audit MCP Server (Streamable HTTP 127.0.0.1 or stdio)
  const auditClient = new Client(
    { name: 'qa-agent-audit', version: '1.0.0' },
    { capabilities: {} }
  );
  if (customHttpUrl) {
    const httpTransport = new StreamableHTTPClientTransport(new URL(customHttpUrl));
    await auditClient.connect(httpTransport);
  } else {
    const stdioTransport = new StdioClientTransport({
      command: 'npx',
      args: ['tsx', 'src/mcp/stdio.ts'],
    });
    await auditClient.connect(stdioTransport);
  }

  return {
    playwrightClient,
    devtoolsClient,
    auditClient,
    closeAll: async () => {
      await Promise.allSettled([
        playwrightClient.close(),
        devtoolsClient.close(),
        auditClient.close(),
      ]);
    },
  };
}
