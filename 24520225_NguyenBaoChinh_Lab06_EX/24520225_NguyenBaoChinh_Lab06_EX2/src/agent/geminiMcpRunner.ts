import 'dotenv/config';
import { GoogleGenAI, mcpToTool } from '@google/genai';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const MCP_HTTP_URL = `http://127.0.0.1:${process.env.MCP_HTTP_PORT ?? 3030}/mcp`;

async function main(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY in .env');
  }

  const ai = new GoogleGenAI({ apiKey });

  // Connect to Streamable HTTP MCP Server bound to 127.0.0.1
  const transport = new StreamableHTTPClientTransport(new URL(MCP_HTTP_URL));
  const mcpClient = new Client(
    { name: 'gemini-streamable-http-client', version: '1.0.0' },
    { capabilities: {} }
  );

  try {
    await mcpClient.connect(transport);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents:
        'Use the connected MCP audit tools to check src/mcp/server.ts for any leaked secrets via check_env_leaks and summarize the result.',
      config: {
        tools: [mcpToTool(mcpClient)],
      },
    });

    console.log('\n=== GEMINI + STREAMABLE HTTP MCP RESPONSE ===\n');
    console.log(response.text);
  } finally {
    await mcpClient.close();
  }
}

main().catch((err: unknown) => {
  console.error('Gemini MCP Runner failed:', err);
  process.exit(1);
});
