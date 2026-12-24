import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  ScanEnvSecretsInputSchema,
  runScanEnvSecrets,
} from '../tools/scanEnvSecrets.js';
import {
  AuditWcagRouteInputSchema,
  runAuditWcagRoute,
} from '../tools/auditWcagRoute.js';
import {
  ProposeA11yPatchInputSchema,
  createA11yPatchProposal,
} from '../tools/proposeA11yPatch.js';
import { logStderr } from '../utils/logger.js';

export function createWebDevMcpServer(): McpServer {
  const server = new McpServer({
    name: 'webdev-qa-mcp-server',
    version: '1.0.0',
  });

  // Tool 1: scan_env_secrets (Read-Only)
  server.tool(
    'scan_env_secrets',
    'Read-only AST and regex scanner inspecting project files to detect exposed API keys, unmasked tokens, or uncommitted .env configurations.',
    ScanEnvSecretsInputSchema.shape,
    async (args) => {
      logStderr('INFO', 'MCP:Tool', 'Executing scan_env_secrets', args);
      const result = await runScanEnvSecrets(ScanEnvSecretsInputSchema.parse(args));
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // Tool 2: audit_wcag_route (Read-Only)
  server.tool(
    'audit_wcag_route',
    'Automated testing tool utilizing Playwright accessibility tree inspection to audit targeted frontend routes for WCAG 2.2 AA violations.',
    AuditWcagRouteInputSchema.shape,
    async (args) => {
      logStderr('INFO', 'MCP:Tool', 'Executing audit_wcag_route', args);
      const result = await runAuditWcagRoute(AuditWcagRouteInputSchema.parse(args));
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // Tool 3: propose_a11y_patch [MUTATING] — strictly gated behind user approval
  server.tool(
    'propose_a11y_patch',
    '[MUTATING] Analyzes detected accessibility flaws and generates a unified diff patch; strictly gated behind explicit human approval before disk mutation.',
    ProposeA11yPatchInputSchema.shape,
    async (args) => {
      logStderr('WARN', 'MCP:Tool', 'Executing [MUTATING] propose_a11y_patch (staged for approval)', args);
      const proposal = await createA11yPatchProposal(ProposeA11yPatchInputSchema.parse(args));
      return {
        content: [{ type: 'text', text: JSON.stringify(proposal, null, 2) }],
      };
    }
  );

  return server;
}
