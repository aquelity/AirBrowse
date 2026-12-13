import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadBundledReleaseNotes, parseBilingualReleaseCommit } from './release-notes.js';

describe('release-notes parser and loader (AB-16)', () => {
  it('parses bilingual English and Chinese sections from a release commit message', () => {
    const commit = [
      'release: v0.3.0 faster debugging, download receipts, and clearer console UX',
      '',
      'English:',
      '- [Debug without switching to DevTools] Automatically return console/page errors',
      '- [Close the loop on file exports] Capture browser downloads to disk',
      '',
      '中文:',
      '- 【联调后台不再切 F12 翻报错】自动带回控制台报错与失败接口',
      '- 【后台导出报表直接闭环】自动接管下载并落盘保存',
    ].join('\n');

    const parsed = parseBilingualReleaseCommit(commit, '0.3.0', '2026-12-12T16:00:00Z');
    expect(parsed).toEqual({
      version: '0.3.0',
      title: 'v0.3.0 faster debugging, download receipts, and clearer console UX',
      publishedAt: '2026-12-12T16:00:00Z',
      en: [
        '[Debug without switching to DevTools] Automatically return console/page errors',
        '[Close the loop on file exports] Capture browser downloads to disk',
      ],
      zh: [
        '【联调后台不再切 F12 翻报错】自动带回控制台报错与失败接口',
        '【后台导出报表直接闭环】自动接管下载并落盘保存',
      ],
    });
  });

  it('returns null when commit has no structured bilingual bullet sections', () => {
    const parsed = parseBilingualReleaseCommit('chore: bump version', '0.4.0');
    expect(parsed).toBeNull();
  });

  it('loads bundled dist/release-notes.json safely and handles missing files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-rn-'));
    try {
      expect(loadBundledReleaseNotes(tmpDir, '0.4.0')).toBeNull();

      const distDir = path.join(tmpDir, 'dist');
      fs.mkdirSync(distDir, { recursive: true });
      fs.writeFileSync(
        path.join(distDir, 'release-notes.json'),
        JSON.stringify({
          version: '0.4.0',
          title: 'v0.4.0 onboarding polish',
          en: ['[10s Demo] Built-in local sandbox task'],
          zh: ['【10 秒体验】内置本地沙盒表单任务'],
        }),
        'utf-8'
      );

      const loaded = loadBundledReleaseNotes(tmpDir, '0.4.0');
      expect(loaded).not.toBeNull();
      expect(loaded?.version).toBe('0.4.0');
      expect(loaded?.en).toHaveLength(1);
      expect(loaded?.zh).toHaveLength(1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
