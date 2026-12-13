import fs from 'node:fs';
import path from 'node:path';

export interface ReleaseNotesPayload {
  version: string;
  title: string;
  publishedAt?: string;
  en: string[];
  zh: string[];
}

function cleanBullet(line: string): string {
  return line.replace(/^\s*[-*•]\s+/, '').trim();
}

export function parseBilingualReleaseCommit(
  commitMessage: string,
  version: string,
  publishedAt?: string
): ReleaseNotesPayload | null {
  const lines = commitMessage.replace(/\r\n/g, '\n').split('\n');
  const firstNonEmpty = lines.find((l) => l.trim().length > 0)?.trim() ?? '';
  const title = firstNonEmpty.replace(/^release:\s*/i, '').trim() || `v${version}`;

  const en: string[] = [];
  const zh: string[] = [];
  let section: 'none' | 'en' | 'zh' = 'none';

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
      const item = cleanBullet(trimmed);
      if (!item) continue;
      if (section === 'en') en.push(item);
      else if (section === 'zh') zh.push(item);
    }
  }

  if (en.length === 0 && zh.length === 0) {
    return null;
  }

  return {
    version: version.replace(/^v/i, ''),
    title,
    ...(publishedAt ? { publishedAt } : {}),
    en,
    zh,
  };
}

export function loadBundledReleaseNotes(
  pkgRoot: string,
  currentVersion?: string
): ReleaseNotesPayload | null {
  const candidates = [
    path.join(pkgRoot, 'dist', 'release-notes.json'),
    path.join(pkgRoot, 'release-notes.json'),
  ];

  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<ReleaseNotesPayload>;
      const en = Array.isArray(raw.en)
        ? raw.en.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        : [];
      const zh = Array.isArray(raw.zh)
        ? raw.zh.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        : [];
      if (en.length === 0 && zh.length === 0) continue;
      const version =
        typeof raw.version === 'string' && raw.version.trim()
          ? raw.version.trim().replace(/^v/i, '')
          : (currentVersion ?? '').replace(/^v/i, '');
      const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : `v${version}`;
      const publishedAt =
        typeof raw.publishedAt === 'string' && raw.publishedAt.trim() ? raw.publishedAt.trim() : undefined;
      return {
        version,
        title,
        ...(publishedAt ? { publishedAt } : {}),
        en,
        zh,
      };
    } catch {
      // Ignore malformed file and try next candidate
    }
  }
  return null;
}
