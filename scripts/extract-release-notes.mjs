import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkgPath = path.join(rootDir, 'package.json');
const outPath = path.join(rootDir, 'dist', 'release-notes.json');

function readPackageVersion() {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  return String(pkg.version || '0.0.0').replace(/^v/i, '');
}

function runGit(args) {
  try {
    return execFileSync('git', args, {
      cwd: rootDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function parseBilingual(commitMessage, version, publishedAt) {
  const lines = commitMessage.replace(/\r\n/g, '\n').split('\n');
  const firstNonEmpty = lines.find((l) => l.trim().length > 0)?.trim() ?? '';
  const title = firstNonEmpty.replace(/^release:\s*/i, '').trim() || `v${version}`;
  const en = [];
  const zh = [];
  let section = 'none';

  for (const rawLine of lines.slice(1)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (/^(english|en)\s*[:：]?$/i.test(trimmed)) {
      section = 'en';
      continue;
    }
    if (/^(中文|简体中文|zh|zh-cn)\s*[:：]?$/i.test(trimmed)) {
      section = 'zh';
      continue;
    }
    if (/^[-*•]\s+/.test(trimmed)) {
      const item = trimmed.replace(/^\s*[-*•]\s+/, '').trim();
      if (!item) continue;
      if (section === 'en') en.push(item);
      else if (section === 'zh') zh.push(item);
    }
  }

  if (en.length === 0 && zh.length === 0) return null;
  return {
    version,
    title,
    ...(publishedAt ? { publishedAt } : {}),
    en,
    zh,
  };
}

function extract() {
  const version = readPackageVersion();
  const tagName = `v${version}`;

  // 1. Prefer exact tag commit (v<version>)
  let commitMsg = runGit(['log', '-1', tagName, '--format=%s%n%n%b']);
  let publishedAt = commitMsg ? runGit(['log', '-1', tagName, '--format=%cI']) : '';

  // 2. Fallback: latest release: commit in git history
  if (!commitMsg) {
    const rev = runGit(['log', '-n', '25', '--grep=^release:', '--format=%H']).split('\n')[0]?.trim();
    if (rev) {
      commitMsg = runGit(['log', '-1', rev, '--format=%s%n%n%b']);
      publishedAt = runGit(['log', '-1', rev, '--format=%cI']);
    }
  }

  const parsed = commitMsg ? parseBilingual(commitMsg, version, publishedAt || undefined) : null;
  if (!parsed) {
    // Keep existing dist/release-notes.json if present (e.g., building from a tarball without .git)
    return;
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf-8');
}

extract();
