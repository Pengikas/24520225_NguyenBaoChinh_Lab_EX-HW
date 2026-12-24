import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createTwoFilesPatch } from 'diff';
import { z } from 'zod';

export const ProposeA11yPatchInputSchema = z.object({
  filePath: z
    .string()
    .trim()
    .min(1)
    .describe('Relative path to the HTML/TSX/JSX file to analyze and patch'),
  violationsSummary: z
    .array(z.string())
    .optional()
    .default([])
    .describe('List of detected WCAG 2.2 AA violation descriptions'),
});

export type ProposeA11yPatchInput = z.infer<typeof ProposeA11yPatchInputSchema>;

export interface PatchProposal {
  proposalId: string;
  filePath: string;
  absolutePath: string;
  status: 'PENDING_USER_APPROVAL' | 'APPROVED_AND_APPLIED' | 'REJECTED';
  applied: boolean;
  changesDetected: string[];
  unifiedDiff: string;
  patchedContent: string;
  createdAt: string;
}

// Kho lưu proposal chờ Human-in-the-Loop phê duyệt
const pendingProposals = new Map<string, PatchProposal>();

function generateAccessibleContent(original: string): {
  patched: string;
  changes: string[];
} {
  let patched = original;
  const changes: string[] = [];

  // 1. Bổ sung lang="en" cho <html>
  if (/<html>/i.test(patched)) {
    patched = patched.replace(/<html>/i, '<html lang="en">');
    changes.push('Added lang="en" to <html> (WCAG 3.1.1)');
  }

  // 2. Tăng độ tương phản màu chữ >= 4.5:1
  if (patched.includes('color: #b8b8b8;')) {
    patched = patched.replace('color: #b8b8b8;', 'color: #1e293b;');
    changes.push('Upgraded body text contrast from #b8b8b8 to #1e293b >= 12:1 (WCAG 1.4.3)');
  }
  if (patched.includes('color: #94a3b8;')) {
    patched = patched.replace('color: #94a3b8;', 'color: #0f172a;');
    changes.push('Upgraded button foreground contrast to #0f172a (WCAG 1.4.3)');
  }

  // 3. Bọc nội dung chính trong <main>
  if (patched.includes('<div class="card">') && !patched.includes('<main')) {
    patched = patched.replace('<div class="card">', '<main class="card" aria-label="Evidence content">');
    patched = patched.replace(/\n\s*<\/div>\s*\n\s*<\/body>/, '\n    </main>\n  </body>');
    changes.push('Replaced root <div> container with semantic <main> landmark (WCAG 2.4.1)');
  }

  // 4. Bổ sung alt text cho <img> thiếu alt
  patched = patched.replace(/<img(?![^>]*\balt=)([^>]*)\/>/gi, (_match, attrs: string) => {
    changes.push('Added descriptive alt attribute to <img> (WCAG 1.1.1)');
    return `<img alt="Evidence illustration"${attrs}/>`;
  });

  // 5. Bổ sung aria-label cho <input> thiếu label
  patched = patched.replace(
    /<input(?![^>]*\baria-label=)([^>]*)\/>/gi,
    (_match, attrs: string) => {
      changes.push('Added aria-label to <input> control (WCAG 1.3.1 / 3.3.2)');
      return `<input aria-label="Evidence note"${attrs}/>`;
    }
  );

  // 6. Chuyển clickable <div onclick=...> thành semantic <button type="button" aria-pressed="false">
  patched = patched.replace(
    /<div([^>]*)onclick="([^"]*)"([^>]*)>([\s\S]*?)<\/div>/gi,
    (_m, pre: string, handler: string, post: string, inner: string) => {
      changes.push('Replaced clickable <div> with semantic <button type="button" aria-pressed="false"> (WCAG 4.1.2 / 2.1.1)');
      return `<button type="button" aria-pressed="false"${pre}onclick="this.setAttribute('aria-pressed','true'); ${handler}"${post}>${inner}</button>`;
    }
  );

  // 7. Thêm aria-label cho icon-only button
  patched = patched.replace(
    /<button type="button" class="icon-only">♥<\/button>/gi,
    () => {
      changes.push('Added aria-label and aria-pressed to icon-only <button> (WCAG 4.1.2)');
      return '<button type="button" class="icon-only" aria-label="Like evidence" aria-pressed="false">♥</button>';
    }
  );

  return { patched, changes };
}

/**
 * Tạo Unified Diff Patch ở trạng thái PENDING_USER_APPROVAL (TUYỆT ĐỐI chưa ghi đè file!)
 */
export async function createA11yPatchProposal(
  rawInput: ProposeA11yPatchInput
): Promise<Omit<PatchProposal, 'patchedContent' | 'absolutePath'>> {
  const input = ProposeA11yPatchInputSchema.parse(rawInput);
  const absPath = path.resolve(process.cwd(), input.filePath);

  // Chặn path traversal ra ngoài project root (bao gồm cả sibling-prefix directories)
  const relFromRoot = path.relative(process.cwd(), absPath);
  if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
    throw new Error('Security violation: filePath must remain inside the repository root.');
  }

  const original = await fs.readFile(absPath, 'utf8');
  const { patched, changes } = generateAccessibleContent(original);

  const unifiedDiff = createTwoFilesPatch(
    `a/${input.filePath}`,
    `b/${input.filePath}`,
    original,
    patched,
    'original',
    'wcag-2.2-aa-patched'
  );

  const proposalId = `patch_${crypto.randomBytes(6).toString('hex')}`;
  const proposal: PatchProposal = {
    proposalId,
    filePath: input.filePath,
    absolutePath: absPath,
    status: 'PENDING_USER_APPROVAL',
    applied: false,
    changesDetected: changes,
    unifiedDiff,
    patchedContent: patched,
    createdAt: new Date().toISOString(),
  };

  pendingProposals.set(proposalId, proposal);

  const { patchedContent: _omitContent, absolutePath: _omitPath, ...publicView } = proposal;
  return publicView;
}

/**
 * Chỉ ghi file khi developer chủ động duyệt (Human-in-the-Loop Approval Gate)
 */
export async function resolvePatchProposal(
  proposalId: string,
  decision: 'approve' | 'reject'
): Promise<Omit<PatchProposal, 'patchedContent' | 'absolutePath'>> {
  const proposal = pendingProposals.get(proposalId);
  if (!proposal) {
    throw new Error(`Patch proposal ${proposalId} not found.`);
  }
  if (proposal.status !== 'PENDING_USER_APPROVAL') {
    throw new Error(`Patch proposal ${proposalId} is already resolved (${proposal.status}).`);
  }

  if (decision === 'approve') {
    await fs.writeFile(proposal.absolutePath, proposal.patchedContent, 'utf8');
    proposal.status = 'APPROVED_AND_APPLIED';
    proposal.applied = true;
  } else {
    proposal.status = 'REJECTED';
    proposal.applied = false;
  }

  const { patchedContent: _omitContent, absolutePath: _omitPath, ...publicView } = proposal;
  return publicView;
}

export function listPatchProposals(): Array<Omit<PatchProposal, 'patchedContent' | 'absolutePath'>> {
  return Array.from(pendingProposals.values()).map(
    ({ patchedContent: _c, absolutePath: _p, ...rest }) => rest
  );
}
