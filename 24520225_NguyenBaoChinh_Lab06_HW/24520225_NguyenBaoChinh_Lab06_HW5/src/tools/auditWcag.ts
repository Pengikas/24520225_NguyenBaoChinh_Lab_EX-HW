import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  runAuditWcagRoute,
  type WcagViolation,
} from './auditWcagRoute.js';
import { logStderr } from '../utils/logger.js';

export interface ParsedSnapshotIssue {
  rule: string;
  severity: 'CRITICAL' | 'SERIOUS' | 'MODERATE';
  message: string;
}

/**
 * Phân tích cây Accessibility Tree Snapshot (ARIA snapshot) để phát hiện:
 * - Unlabeled buttons (nút chỉ có biểu tượng hoặc rỗng tên truy cập)
 * - Missing form labels (textbox/input không có tên nhãn)
 * - Broken heading hierarchy (nhảy bậc heading h1 -> h3 hoặc thiếu heading)
 */
export function parseA11ySnapshot(snapshotText: string): ParsedSnapshotIssue[] {
  const issues: ParsedSnapshotIssue[] = [];
  const lines = snapshotText.split(/\r?\n/);
  const headingLevels: number[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // 1. Unlabeled button: `- button` không kèm nhãn chuỗi chữ hoặc chỉ có ký hiệu icon
    if (/^-\s*button(?:\s*$|\s+"[^\p{L}\p{N}]*"|\s+\[)/u.test(line)) {
      issues.push({
        rule: 'a11y-tree-unlabeled-button',
        severity: 'CRITICAL',
        message: `Unlabeled button detected in accessibility tree: ${line}`,
      });
    }

    // 2. Missing textbox label: `- textbox` không có accessible name (chỉ có placeholder hoặc trống)
    if (/^-\s*textbox(?:\s*$|\s+\[)/u.test(line)) {
      issues.push({
        rule: 'a11y-tree-missing-label',
        severity: 'SERIOUS',
        message: `Form textbox lacks accessible label in accessibility tree: ${line}`,
      });
    }

    // 3. Heading hierarchy check (`heading "..." [level=N]`)
    const headingMatch = line.match(/heading\b.*\[level=(\d+)\]/i);
    if (headingMatch?.[1]) {
      headingLevels.push(Number(headingMatch[1]));
    }
  }

  for (let i = 1; i < headingLevels.length; i += 1) {
    const prev = headingLevels[i - 1]!;
    const curr = headingLevels[i]!;
    if (curr - prev > 1) {
      issues.push({
        rule: 'a11y-tree-broken-headings',
        severity: 'MODERATE',
        message: `Broken heading hierarchy: jumped from h${prev} directly to h${curr}.`,
      });
    }
  }

  return issues;
}

/**
 * YÊU CẦU CODE CONTRACT (HW5): Đăng ký `audit_wcag_route` bằng `server.registerTool(...)`
 * với `annotations: { readOnlyHint: true }` và trả về cả `content` lẫn `structuredContent`.
 */
export function registerWcagTool(server: McpServer): void {
  server.registerTool(
    'audit_wcag_route',
    {
      title: 'Playwright WCAG 2.2 AA Accessibility Tree Auditor',
      description:
        'Inspects DOM accessibility tree snapshot for unlabeled buttons, missing labels, and broken headings.',
      inputSchema: {
        url: z.string().url('A valid http:// or https:// URL is required'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
      },
    },
    async ({ url }) => {
      logStderr('INFO', 'MCP:Tool', 'Executing audit_wcag_route (registerTool v2)', { url });
      const audit = await runAuditWcagRoute({ url, waitMs: 300 });
      const snapshotIssues = parseA11ySnapshot(audit.ariaTreeSnapshot);

      const mergedViolations: WcagViolation[] = [
        ...audit.violations,
        ...snapshotIssues
          .filter((si) => !audit.violations.some((v) => v.message.includes(si.message)))
          .map((si, idx) => ({
            id: `${si.rule}-${idx}`,
            wcagCriterion: 'WCAG 2.2 AA Accessibility Tree Check',
            severity: si.severity,
            selector: 'accessibility-tree',
            message: si.message,
            recommendedFix: 'Add explicit accessible names/labels or repair heading levels.',
          })),
      ];

      const structuredContent = {
        url: audit.url,
        pageTitle: audit.pageTitle,
        passed: mergedViolations.length === 0,
        violationCount: mergedViolations.length,
        violations: mergedViolations,
        ariaTreeSnapshot: audit.ariaTreeSnapshot,
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(structuredContent, null, 2) }],
        structuredContent,
      };
    }
  );
}
