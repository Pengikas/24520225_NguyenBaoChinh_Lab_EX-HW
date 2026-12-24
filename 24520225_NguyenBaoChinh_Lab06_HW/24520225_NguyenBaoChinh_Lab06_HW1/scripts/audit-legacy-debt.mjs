import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = process.cwd();
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'evidence', '.mongodb-data']);
const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json', '.env', '.example', '.html', '.css']);

const FORBIDDEN_PATTERNS = [
  { name: 'GridFS library (gridfs-stream)', regex: /gridfs-stream/i },
  { name: 'GridFS library (multer-gridfs-storage)', regex: /multer-gridfs-storage/i },
  { name: 'MongoDB GridFSBucket usage', regex: /GridFSBucket/i },
  { name: 'Dead Heroku endpoint (*.herokuapp.com)', regex: /[a-z0-9-]+\.herokuapp\.com/i },
];

const violations = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (IGNORED_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full);
    } else if (TEXT_EXTS.has(extname(entry))) {
      // Skip self-audit script
      if (full.endsWith('audit-legacy-debt.mjs')) continue;
      const content = readFileSync(full, 'utf8');
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.regex.test(content)) {
          violations.push({ file: full.replace(ROOT + '/', ''), rule: pattern.name });
        }
      }
    }
  }
}

walk(ROOT);

if (violations.length > 0) {
  console.error('❌ Zero Legacy Debt Audit FAILED:');
  for (const v of violations) {
    console.error(`  - ${v.file}: ${v.rule}`);
  }
  process.exit(1);
}

console.log('✅ Zero Legacy Debt Audit PASSED: 0 GridFS references, 0 *.herokuapp.com endpoints.');
