import fs from 'node:fs/promises';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';
import { logStderr } from './logger.js';

const SECRET_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  {
    label: 'Hardcoded API Key',
    regex: /(?:api[_-]?key|secret[_-]?key)\s*[:=]\s*['"][A-Za-z0-9_\-]{12,}['"]/i,
  },
  {
    label: 'Google/Firebase Key',
    regex: /AIza[0-9A-Za-z\-_]{35}/,
  },
  {
    label: 'Private Key Block',
    regex: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/,
  },
];

function resolveWorkspacePath(filePath: string): string | null {
  const root = process.cwd();
  const resolved = path.resolve(root, filePath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

function createErrorFrame(text: string) {
  return {
    isError: true as const,
    content: [{ type: 'text' as const, text }],
  };
}

export function createWebDevAuditMcpServer(): McpServer {
  const server = new McpServer({
    name: 'web-dev-audit-mcp-server',
    version: '2.0.0',
  });

  // Tool 1: inspect_component_file (read component source code for QA inspection & patching)
  server.registerTool(
    'inspect_component_file',
    {
      description: 'Read a frontend component source file inside the workspace for QA inspection.',
      inputSchema: z.object({
        filePath: z.string().min(1).describe('Relative path to the component file'),
      }),
      outputSchema: z.object({
        filePath: z.string(),
        lineCount: z.number(),
        source: z.string(),
      }),
    },
    async ({ filePath }) => {
      const resolved = resolveWorkspacePath(filePath);
      if (!resolved) {
        return createErrorFrame(`Access denied: path "${filePath}" escapes workspace root.`);
      }

      try {
        const source = await fs.readFile(resolved, 'utf8');
        const result = {
          filePath,
          lineCount: source.split('\n').length,
          source,
        };
        return {
          structuredContent: result,
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        logStderr('WARN', 'inspect_component_file failed', { filePath, msg });
        return createErrorFrame(`File not found or unreadable: ${filePath} (${msg})`);
      }
    }
  );

  // Tool 2: check_env_leaks (scan source file for hardcoded API keys or leaked secrets)
  server.registerTool(
    'check_env_leaks',
    {
      description: 'Scan a source file for hardcoded API keys or leaked secrets.',
      inputSchema: z.object({
        filePath: z.string().min(1).describe('Relative path to scan'),
      }),
      outputSchema: z.object({
        filePath: z.string(),
        passed: z.boolean(),
        findings: z.array(z.string()),
      }),
    },
    async ({ filePath }) => {
      const resolved = resolveWorkspacePath(filePath);
      if (!resolved) {
        return createErrorFrame(`Invalid path outside workspace: ${filePath}`);
      }

      try {
        const content = await fs.readFile(resolved, 'utf8');
        const findings: string[] = [];

        for (const pattern of SECRET_PATTERNS) {
          if (pattern.regex.test(content)) {
            findings.push(`Detected ${pattern.label} in ${filePath}`);
          }
        }

        const report = {
          filePath,
          passed: findings.length === 0,
          findings,
        };

        if (!report.passed) {
          return {
            isError: true as const,
            structuredContent: report,
            content: [{ type: 'text' as const, text: JSON.stringify(report, null, 2) }],
          };
        }

        return {
          structuredContent: report,
          content: [{ type: 'text' as const, text: JSON.stringify(report, null, 2) }],
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return createErrorFrame(`Unable to scan file "${filePath}": ${msg}`);
      }
    }
  );

  // Tool 3: audit_wcag_buttons (scan TSX/JSX for clickable <div onClick> and icon-only buttons lacking aria-label)
  server.registerTool(
    'audit_wcag_buttons',
    {
      description: 'Audit a TSX/JSX file for clickable <div> anti-patterns and accessible <button> compliance.',
      inputSchema: z.object({
        filePath: z.string().min(1).describe('Relative path to TSX/JSX component'),
      }),
      outputSchema: z.object({
        filePath: z.string(),
        passed: z.boolean(),
        violations: z.array(z.string()),
      }),
    },
    async ({ filePath }) => {
      const resolved = resolveWorkspacePath(filePath);
      if (!resolved) {
        return createErrorFrame(`Invalid path outside workspace: ${filePath}`);
      }

      try {
        const source = await fs.readFile(resolved, 'utf8');
        const violations: string[] = [];

        if (/<div[^>]*onClick=/i.test(source)) {
          violations.push(
            'Found clickable <div> with onClick handler; replace with semantic <button type="button">.'
          );
        }

        const iconOnlyButtons = source.match(/<button(?![^>]*aria-label)[^>]*>\s*(?:<svg|✕|×)\s*/gi);
        if (iconOnlyButtons && iconOnlyButtons.length > 0) {
          violations.push('Found icon-only <button> without aria-label attribute.');
        }

        const report = {
          filePath,
          passed: violations.length === 0,
          violations,
        };

        if (!report.passed) {
          return {
            isError: true as const,
            structuredContent: report,
            content: [{ type: 'text' as const, text: JSON.stringify(report, null, 2) }],
          };
        }

        return {
          structuredContent: report,
          content: [{ type: 'text' as const, text: JSON.stringify(report, null, 2) }],
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return createErrorFrame(`Unable to audit file "${filePath}": ${msg}`);
      }
    }
  );

  return server;
}
