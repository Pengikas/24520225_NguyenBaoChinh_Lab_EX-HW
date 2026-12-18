import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { google } from '@ai-sdk/google';
import {
  ToolLoopAgent,
  isStepCount,
  tool,
  type ModelMessage,
  type ToolApprovalResponse,
} from 'ai';
import { z } from 'zod/v4';
import { connectQaMcpServers } from './mcpConnections.js';

const TARGET_APP_URL = process.env.TARGET_APP_URL ?? 'http://127.0.0.1:5173';

function resolveWorkspacePath(filePath: string): string | null {
  const root = process.cwd();
  const resolved = path.resolve(root, filePath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

async function main(): Promise<void> {
  const clients = await connectQaMcpServers();
  const rl = readline.createInterface({ input, output });

  try {
    const qaAgent = new ToolLoopAgent({
      model: google('gemini-2.5-flash'),
      instructions: [
        'You are an autonomous Web-Dev QA & Self-Healing Agent.',
        '1. Use browser_snapshot (Playwright MCP) to inspect the deterministic accessibility tree and WCAG compliance.',
        '2. Use devtools_audit (Chrome DevTools MCP) to inspect LCP/INP performance, network waterfall (CORS, payload sizes), and browser console errors.',
        '3. Use inspect_component_file and audit_wcag_buttons (Custom MCP) to inspect source code.',
        '4. Propose minimal, targeted fixes via applyPatch for human approval.',
        '5. When a tool execution is not approved, do not retry it.',
      ].join('\n'),

      // Loop Containment: hard limit of 20 steps
      stopWhen: isStepCount(20),

      // Human-in-the-Loop Safeguards: require developer confirmation before writing to disk
      toolApproval: {
        applyPatch: 'user-approval',
      },

      tools: {
        // Playwright MCP -> browser_snapshot (structured accessibility tree)
        browser_snapshot: tool({
          description:
            'Navigate to URL and extract structured accessibility tree via Playwright MCP browser_snapshot.',
          inputSchema: z.object({
            url: z.string().url(),
          }),
          execute: async ({ url }) => {
            await clients.playwrightClient.callTool({
              name: 'browser_navigate',
              arguments: { url },
            });
            return clients.playwrightClient.callTool({
              name: 'browser_snapshot',
              arguments: {},
            });
          },
        }),

        // Chrome DevTools MCP -> LCP/INP traces, network waterfall & console errors
        devtools_audit: tool({
          description:
            'Capture performance metrics (LCP, INP), network waterfall (CORS/payload sizes), and console errors via chrome-devtools-mcp.',
          inputSchema: z.object({
            url: z.string().url(),
          }),
          execute: async ({ url }) => {
            await clients.devtoolsClient.callTool({
              name: 'navigate_page',
              arguments: { url },
            });
            const consoleLogs = await clients.devtoolsClient.callTool({
              name: 'list_console_messages',
              arguments: {},
            });
            const networkRequests = await clients.devtoolsClient.callTool({
              name: 'list_network_requests',
              arguments: {},
            });
            return { consoleLogs, networkRequests };
          },
        }),

        // Custom MCP Server -> inspect component & audit WCAG
        inspect_component_file: tool({
          description: 'Inspect local frontend component code via Custom MCP Server.',
          inputSchema: z.object({ filePath: z.string().min(1) }),
          execute: async ({ filePath }) =>
            clients.auditClient.callTool({
              name: 'inspect_component_file',
              arguments: { filePath },
            }),
        }),

        audit_wcag_buttons: tool({
          description: 'Audit frontend component for WCAG button compliance via Custom MCP Server.',
          inputSchema: z.object({ filePath: z.string().min(1) }),
          execute: async ({ filePath }) =>
            clients.auditClient.callTool({
              name: 'audit_wcag_buttons',
              arguments: { filePath },
            }),
        }),

        // State-mutating tool protected by toolApproval: { applyPatch: 'user-approval' }
        applyPatch: tool({
          description: 'Apply a targeted repair patch to a file on disk after human approval.',
          inputSchema: z.object({
            filePath: z.string().min(1),
            newContent: z.string(),
            reason: z.string(),
          }),
          execute: async ({ filePath, newContent }) => {
            const resolved = resolveWorkspacePath(filePath);
            if (!resolved) {
              throw new Error(`Refused to write outside workspace: ${filePath}`);
            }

            await fs.writeFile(resolved, newContent, 'utf8');
            return { applied: true, filePath };
          },
        }),
      },
    });

    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: `Run a full accessibility (WCAG), performance (LCP/INP), network, and console QA audit against ${TARGET_APP_URL}. If any UI or accessibility violation is detected, inspect the source component and submit a targeted repair patch for my approval.`,
      },
    ];

    let finalReportText = '';

    for (let turn = 0; turn < 20; turn++) {
      const result = await qaAgent.generate({ messages });
      messages.push(...result.responseMessages);

      const approvals: ToolApprovalResponse[] = [];
      for (const part of result.content) {
        if (part.type !== 'tool-approval-request' || part.isAutomatic) {
          continue;
        }
        const toolInput = part.toolCall.input as { filePath?: string; reason?: string };
        const answer = await rl.question(
          `\n[HUMAN APPROVAL REQUIRED]\nTool: ${part.toolCall.toolName}\nFile: ${toolInput.filePath ?? '(unknown)'}\nReason: ${toolInput.reason ?? part.reason ?? '(none)'}\nApply patch to disk? (y/N): `
        );
        const approved = answer.trim().toLowerCase() === 'y';
        approvals.push({
          type: 'tool-approval-response',
          approvalId: part.approvalId,
          approved,
          reason: approved ? 'Approved by developer via CLI.' : 'Patch rejected by developer.',
        });
      }

      if (approvals.length === 0) {
        finalReportText = result.text;
        break;
      }

      messages.push({
        role: 'tool',
        content: approvals,
      });
    }

    console.log('\n=== QA AGENT REPORT ===\n');
    console.log(finalReportText);
  } finally {
    rl.close();
    await clients.closeAll();
  }
}

main().catch((err: unknown) => {
  console.error('QA Agent failed:', err);
  process.exit(1);
});
