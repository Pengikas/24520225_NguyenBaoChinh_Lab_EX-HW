import { chromium } from 'playwright';
import { z } from 'zod';

export const AuditWcagRouteInputSchema = z.object({
  url: z
    .string()
    .url('A valid http:// or https:// target route URL is required')
    .describe('Target frontend route to audit (e.g., http://127.0.0.1:4100/demo/flawed or http://localhost:5173)'),
  waitMs: z.number().int().min(0).max(5000).default(500),
});

export type AuditWcagRouteInput = z.infer<typeof AuditWcagRouteInputSchema>;

export interface WcagViolation {
  id: string;
  wcagCriterion: string;
  severity: 'CRITICAL' | 'SERIOUS' | 'MODERATE';
  selector: string;
  message: string;
  recommendedFix: string;
}

export interface AuditWcagRouteResult {
  url: string;
  pageTitle: string;
  auditedAt: string;
  passed: boolean;
  violationCount: number;
  violations: WcagViolation[];
  ariaTreeSnapshot: string;
}

export async function runAuditWcagRoute(
  rawInput: AuditWcagRouteInput
): Promise<AuditWcagRouteResult> {
  const input = AuditWcagRouteInputSchema.parse(rawInput);

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(input.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    if (input.waitMs > 0) {
      await page.waitForTimeout(input.waitMs);
    }

    const pageTitle = await page.title();

    // 1. Lấy Playwright Accessibility Tree (ARIA Snapshot)
    const ariaTreeSnapshot = await page.locator('body').ariaSnapshot();

    // 2. Đánh giá chi tiết các tiêu chí WCAG 2.2 AA trực tiếp trên DOM + computed styles
    const violations = await page.evaluate(() => {
      const found: Array<{
        id: string;
        wcagCriterion: string;
        severity: 'CRITICAL' | 'SERIOUS' | 'MODERATE';
        selector: string;
        message: string;
        recommendedFix: string;
      }> = [];

      // WCAG 3.1.1: html[lang]
      if (!document.documentElement.getAttribute('lang')?.trim()) {
        found.push({
          id: 'html-missing-lang',
          wcagCriterion: 'WCAG 3.1.1 Language of Page (Level A)',
          severity: 'SERIOUS',
          selector: 'html',
          message: 'Document <html> element is missing a valid lang attribute.',
          recommendedFix: 'Add lang="en" (or appropriate BCP-47 language tag) to <html>.',
        });
      }

      // WCAG 2.4.1: <main> landmark
      if (!document.querySelector('main, [role="main"]')) {
        found.push({
          id: 'missing-main-landmark',
          wcagCriterion: 'WCAG 2.4.1 Bypass Blocks / Landmark Region',
          severity: 'MODERATE',
          selector: 'body',
          message: 'Page does not contain a semantic <main> landmark.',
          recommendedFix: 'Wrap primary page content inside a <main> element.',
        });
      }

      // WCAG 1.1.1: <img> missing alt
      document.querySelectorAll('img').forEach((img, idx) => {
        const alt = img.getAttribute('alt');
        if (alt === null || alt.trim() === '') {
          found.push({
            id: `img-missing-alt-${idx}`,
            wcagCriterion: 'WCAG 1.1.1 Non-text Content (Level A)',
            severity: 'CRITICAL',
            selector: `img:nth-of-type(${idx + 1})`,
            message: 'Image element is missing descriptive alt text.',
            recommendedFix: 'Add a meaningful alt="..." description to the <img> tag.',
          });
        }
      });

      // WCAG 2.1.1 & 4.1.2: Non-semantic clickable <div>/<span>
      document.querySelectorAll('div[onclick], span[onclick]').forEach((el, idx) => {
        found.push({
          id: `non-semantic-clickable-${idx}`,
          wcagCriterion: 'WCAG 4.1.2 Name, Role, Value & 2.1.1 Keyboard (Level A)',
          severity: 'CRITICAL',
          selector: `${el.tagName.toLowerCase()}[onclick]:nth-of-type(${idx + 1})`,
          message: `Interactive <${el.tagName.toLowerCase()}> uses onclick instead of semantic <button>.`,
          recommendedFix: 'Replace clickable <div>/<span> with semantic <button type="button" aria-pressed="false">.',
        });
      });

      // WCAG 4.1.2: Icon-only <button> lacking accessible name
      document.querySelectorAll('button').forEach((btn, idx) => {
        const text = (btn.textContent ?? '').replace(/[^\p{L}\p{N}]/gu, '').trim();
        const ariaLabel = btn.getAttribute('aria-label')?.trim() ?? '';
        const ariaLabelledBy = btn.getAttribute('aria-labelledby')?.trim() ?? '';
        if (!text && !ariaLabel && !ariaLabelledBy) {
          found.push({
            id: `button-missing-accessible-name-${idx}`,
            wcagCriterion: 'WCAG 4.1.2 Name, Role, Value (Level A)',
            severity: 'CRITICAL',
            selector: `button:nth-of-type(${idx + 1})`,
            message: 'Icon-only <button> has no accessible name (missing visible words or aria-label).',
            recommendedFix: 'Add aria-label="Describe action" (and aria-pressed if toggleable) to the <button>.',
          });
        }
      });

      // WCAG 1.3.1 & 3.3.2: <input>/<textarea> missing label
      document.querySelectorAll('input, textarea, select').forEach((field, idx) => {
        const inputEl = field as HTMLInputElement;
        if (inputEl.type === 'hidden') return;
        const id = inputEl.id;
        const hasLabelFor = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
        const hasWrappingLabel = Boolean(inputEl.closest('label'));
        const hasAria = Boolean(
          inputEl.getAttribute('aria-label')?.trim() || inputEl.getAttribute('aria-labelledby')?.trim()
        );
        if (!hasLabelFor && !hasWrappingLabel && !hasAria) {
          found.push({
            id: `input-missing-label-${idx}`,
            wcagCriterion: 'WCAG 1.3.1 Info & Relationships / 3.3.2 Labels (Level A)',
            severity: 'SERIOUS',
            selector: `${field.tagName.toLowerCase()}:nth-of-type(${idx + 1})`,
            message: `Form control <${field.tagName.toLowerCase()}> has no associated <label> or aria-label.`,
            recommendedFix: 'Add an explicit <label for="..."> or aria-label="..." attribute.',
          });
        }
      });

      // WCAG 1.4.3: Color Contrast < 4.5:1 trên thẻ văn bản chính
      // Inline RGB/luminance math (no named helper functions) to avoid esbuild/tsx __name() injection in browser context
      const bgMatch = getComputedStyle(document.body).backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      const bgRgb: [number, number, number] =
        bgMatch && bgMatch[1] && bgMatch[2] && bgMatch[3]
          ? [Number(bgMatch[1]), Number(bgMatch[2]), Number(bgMatch[3])]
          : [255, 255, 255];
      const bgNorm = bgRgb.map((c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      const bgLum = 0.2126 * (bgNorm[0] ?? 0) + 0.7152 * (bgNorm[1] ?? 0) + 0.0722 * (bgNorm[2] ?? 0);

      document.querySelectorAll('p').forEach((p, idx) => {
        const fgMatch = getComputedStyle(p).color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!fgMatch || !fgMatch[1] || !fgMatch[2] || !fgMatch[3]) return;
        const fgRgb: [number, number, number] = [Number(fgMatch[1]), Number(fgMatch[2]), Number(fgMatch[3])];
        const fgNorm = fgRgb.map((c) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        const fgLum = 0.2126 * (fgNorm[0] ?? 0) + 0.7152 * (fgNorm[1] ?? 0) + 0.0722 * (fgNorm[2] ?? 0);
        const ratio = (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05);
        if (ratio < 4.5) {
          found.push({
            id: `low-contrast-text-${idx}`,
            wcagCriterion: 'WCAG 1.4.3 Contrast Minimum >= 4.5:1 (Level AA)',
            severity: 'SERIOUS',
            selector: `p:nth-of-type(${idx + 1})`,
            message: `Paragraph contrast ratio is ${ratio.toFixed(2)}:1 (below 4.5:1 AA minimum).`,
            recommendedFix: 'Darken foreground text color (or brighten against dark surface) to >= 4.5:1.',
          });
        }
      });

      return found;
    });

    return {
      url: input.url,
      pageTitle,
      auditedAt: new Date().toISOString(),
      passed: violations.length === 0,
      violationCount: violations.length,
      violations,
      ariaTreeSnapshot,
    };
  } finally {
    await browser.close();
  }
}
