import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ts from 'typescript';
import { z } from 'zod';

const execFileAsync = promisify(execFile);

export const ScanEnvSecretsInputSchema = z.object({
  targetDir: z
    .string()
    .trim()
    .min(1)
    .default('.')
    .describe('Relative or absolute directory path to scan (read-only)'),
  includeEnvCheck: z
    .boolean()
    .default(true)
    .describe('Check for uncommitted .env files and .gitignore coverage'),
});

export type ScanEnvSecretsInput = z.infer<typeof ScanEnvSecretsInputSchema>;

export interface SecretFinding {
  file: string;
  line: number;
  column: number;
  detector: 'AST' | 'REGEX' | 'ENV_HYGIENE';
  rule: string;
  severity: 'HIGH' | 'CRITICAL' | 'MEDIUM';
  maskedPreview: string;
}

export interface ScanEnvSecretsResult {
  scannedFiles: number;
  findingsCount: number;
  findings: SecretFinding[];
  uncommittedEnvFiles: string[];
  envIgnoredInGitignore: boolean;
}

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'evidence',
  '.mongodb-data',
]);

const CODE_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.env', '.yaml', '.yml']);

interface PatternRule {
  rule: string;
  severity: 'HIGH' | 'CRITICAL';
  regex: RegExp;
}

const SECRET_PATTERNS: PatternRule[] = [
  { rule: 'AWS Access Key ID', severity: 'CRITICAL', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { rule: 'Google / Firebase API Key', severity: 'HIGH', regex: /\bAIza[0-9A-Za-z\-_]{35}\b/g },
  { rule: 'Stripe / Provider Secret Key', severity: 'CRITICAL', regex: /\b(?:sk_live|sk_test|rk_live)_[0-9A-Za-z]{16,}\b/g },
  { rule: 'GitHub Personal Access Token', severity: 'CRITICAL', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b/g },
  { rule: 'Private Key PEM Block', severity: 'CRITICAL', regex: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/g },
  { rule: 'Unmasked JWT Bearer Token', severity: 'HIGH', regex: /\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g },
];

const SENSITIVE_IDENTIFIER_RE = /(secret|token|api[_-]?key|private[_-]?key|password|passwd|auth[_-]?key)/i;

function maskSecret(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 8) return '****';
  return `${clean.slice(0, 4)}****${clean.slice(-4)}`;
}

async function collectFiles(dir: string, out: string[] = []): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectFiles(fullPath, out);
    } else if (
      entry.name.startsWith('.env') ||
      TEXT_EXTS.has(path.extname(entry.name).toLowerCase())
    ) {
      out.push(fullPath);
    }
  }
  return out;
}

/**
 * AST Scanner sử dụng TypeScript Compiler API để phát hiện literal token/secret gán vào biến nhạy cảm
 */
function scanFileWithAst(filePath: string, relPath: string, content: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true
  );

  const inspectLiteral = (node: ts.Node, identifierName: string, rawText: string) => {
    if (rawText.length < 12) return;
    if (rawText.startsWith('http://') || rawText.startsWith('https://')) return;
    if (/^(your_|change_me|placeholder|example)/i.test(rawText)) return;

    const matchedRule = SECRET_PATTERNS.find((p) => {
      p.regex.lastIndex = 0;
      return p.regex.test(rawText);
    });

    if (matchedRule || SENSITIVE_IDENTIFIER_RE.test(identifierName)) {
      const pos = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
      findings.push({
        file: relPath,
        line: pos.line + 1,
        column: pos.character + 1,
        detector: 'AST',
        rule: matchedRule
          ? `AST Literal: ${matchedRule.rule}`
          : `AST Sensitive Assignment (${identifierName})`,
        severity: matchedRule?.severity ?? 'HIGH',
        maskedPreview: maskSecret(rawText),
      });
    }
  };

  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && ts.isStringLiteralLike(node.initializer)) {
      inspectLiteral(node.initializer, node.name.getText(sourceFile), node.initializer.text);
    } else if (ts.isVariableDeclaration(node) && node.initializer && ts.isStringLiteralLike(node.initializer)) {
      inspectLiteral(node.initializer, node.name.getText(sourceFile), node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return findings;
}

function scanFileWithRegex(relPath: string, content: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((lineText, idx) => {
    for (const rule of SECRET_PATTERNS) {
      rule.regex.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = rule.regex.exec(lineText)) !== null) {
        findings.push({
          file: relPath,
          line: idx + 1,
          column: match.index + 1,
          detector: 'REGEX',
          rule: rule.rule,
          severity: rule.severity,
          maskedPreview: maskSecret(match[0]),
        });
      }
    }
  });

  return findings;
}

async function detectUncommittedEnvFiles(rootDir: string): Promise<{
  uncommittedEnvFiles: string[];
  envIgnoredInGitignore: boolean;
}> {
  let envIgnoredInGitignore = false;
  try {
    const gitignore = await fs.readFile(path.join(rootDir, '.gitignore'), 'utf8');
    envIgnoredInGitignore = /^\.env\b/m.test(gitignore);
  } catch {
    envIgnoredInGitignore = false;
  }

  const uncommittedEnvFiles: string[] = [];
  try {
    const { stdout } = await execFileAsync('git', ['status', '--porcelain', '--ignored'], {
      cwd: rootDir,
    });
    for (const line of stdout.split(/\r?\n/)) {
      if (line.length < 4) continue;
      const filePart = line.slice(3).trim();
      if (path.basename(filePart).startsWith('.env') && !filePart.endsWith('.example')) {
        uncommittedEnvFiles.push(filePart);
      }
    }
  } catch {
    // Không phải git repo hoặc git chưa init
  }

  return { uncommittedEnvFiles, envIgnoredInGitignore };
}

export async function runScanEnvSecrets(
  rawInput: ScanEnvSecretsInput
): Promise<ScanEnvSecretsResult> {
  const input = ScanEnvSecretsInputSchema.parse(rawInput);
  const absRoot = path.resolve(process.cwd(), input.targetDir);
  const files = await collectFiles(absRoot);

  const findings: SecretFinding[] = [];
  const dedupe = new Set<string>();

  for (const file of files) {
    const relPath = path.relative(absRoot, file) || path.basename(file);
    // Bỏ qua chính bộ regex định nghĩa trong file scanner
    if (relPath.endsWith('scanEnvSecrets.ts')) continue;

    const content = await fs.readFile(file, 'utf8');
    const ext = path.extname(file).toLowerCase();

    const perFile: SecretFinding[] = [];
    if (CODE_EXTS.has(ext)) {
      perFile.push(...scanFileWithAst(file, relPath, content));
    }
    perFile.push(...scanFileWithRegex(relPath, content));

    // Kiểm tra file .env không phải .env.example có chứa biến chưa che
    if (path.basename(file).startsWith('.env') && !file.endsWith('.example')) {
      const lines = content.split(/\r?\n/);
      lines.forEach((lineText, idx) => {
        const m = lineText.match(/^([A-Z0-9_]*(?:SECRET|TOKEN|KEY|PASSWORD)[A-Z0-9_]*)=(.+)$/);
        if (m && m[1] && m[2] && m[2].trim().length >= 8) {
          perFile.push({
            file: relPath,
            line: idx + 1,
            column: 1,
            detector: 'ENV_HYGIENE',
            rule: `Unmasked secret in ${path.basename(file)} (${m[1]})`,
            severity: 'MEDIUM',
            maskedPreview: maskSecret(m[2]),
          });
        }
      });
    }

    for (const f of perFile) {
      const key = `${f.file}:${f.line}:${f.maskedPreview}:${f.detector}`;
      if (!dedupe.has(key)) {
        dedupe.add(key);
        findings.push(f);
      }
    }
  }

  const { uncommittedEnvFiles, envIgnoredInGitignore } = input.includeEnvCheck
    ? await detectUncommittedEnvFiles(absRoot)
    : { uncommittedEnvFiles: [], envIgnoredInGitignore: true };

  if (input.includeEnvCheck && !envIgnoredInGitignore) {
    findings.push({
      file: '.gitignore',
      line: 1,
      column: 1,
      detector: 'ENV_HYGIENE',
      rule: '.gitignore does not explicitly exclude .env files',
      severity: 'HIGH',
      maskedPreview: '.env missing',
    });
  }

  return {
    scannedFiles: files.length,
    findingsCount: findings.length,
    findings,
    uncommittedEnvFiles,
    envIgnoredInGitignore,
  };
}
