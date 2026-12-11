import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { installDesktopShortcut, normalizeStableCliEntry } from './desktop.js';

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-desktop-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('desktop shortcut generator', () => {
  it('normalizes versioned pnpm store paths to stable symlinked node_modules paths', () => {
    expect(
      normalizeStableCliEntry(
        'D:\\Devenv\\pnpm-global\\global\\5\\node_modules\\.pnpm\\@aquelity+airbrowse@0.1.4\\node_modules\\@aquelity\\airbrowse\\dist\\index.js'
      )
    ).toBe('D:\\Devenv\\pnpm-global\\global\\5\\node_modules\\@aquelity\\airbrowse\\dist\\index.js');

    expect(
      normalizeStableCliEntry(
        'C:\\Users\\wwwed\\AppData\\Local\\pnpm\\global\\5\\.pnpm\\@aquelity+airbrowse@0.1.4\\node_modules\\@aquelity\\airbrowse\\dist\\index.js'
      )
    ).toBe('C:\\Users\\wwwed\\AppData\\Local\\pnpm\\global\\5\\node_modules\\@aquelity\\airbrowse\\dist\\index.js');

    expect(
      normalizeStableCliEntry(
        '/Users/dev/Library/pnpm/global/5/node_modules/.pnpm/@aquelity+airbrowse@0.1.4/node_modules/@aquelity/airbrowse/dist/index.js'
      )
    ).toBe('/Users/dev/Library/pnpm/global/5/node_modules/@aquelity/airbrowse/dist/index.js');

    expect(
      normalizeStableCliEntry('/usr/local/lib/node_modules/@aquelity/airbrowse/dist/index.js')
    ).toBe('/usr/local/lib/node_modules/@aquelity/airbrowse/dist/index.js');
  });
  it('creates macOS .app bundle with Info.plist and executable launcher', () => {
    const desktopDir = createTempDir();
    const res = installDesktopShortcut({
      desktopDir,
      platform: 'darwin',
      nodePath: '/usr/local/bin/node',
      cliEntryPath: '/Users/demo/airbrowse/dist/index.js',
    });

    expect(res.label).toBe('AirBrowse Console.app');
    const plist = fs.readFileSync(path.join(res.shortcutPath, 'Contents', 'Info.plist'), 'utf-8');
    expect(plist.includes('LSBackgroundOnly') || plist.includes('LSUIElement')).toBe(true);
    const nativeLaunch = path.join(res.shortcutPath, 'Contents', 'Resources', 'launch.sh');
    const fallbackExec = path.join(res.shortcutPath, 'Contents', 'MacOS', 'AirBrowseConsole');
    const scriptPath = fs.existsSync(nativeLaunch) ? nativeLaunch : fallbackExec;
    expect(fs.existsSync(scriptPath)).toBe(true);
    const script = fs.readFileSync(scriptPath, 'utf-8');
    expect(script).toContain('nohup');
    expect(script).toContain("'/usr/local/bin/node'");
    expect(script).toContain('ui --app');
    expect(script).toContain('-y @aquelity/airbrowse@latest');
  });

  it('creates silent Windows .vbs launcher with UTF-16LE BOM and npx fallback', () => {
    const desktopDir = createTempDir();
    const res = installDesktopShortcut({
      desktopDir,
      platform: 'win32',
      nodePath: 'D:\\Devenv\\nodejs\\node.exe',
      cliEntryPath: 'D:\\Project\\airbrowse\\dist\\index.js',
    });

    expect(res.label).toBe('AirBrowse Console.vbs');
    expect(fs.existsSync(res.shortcutPath)).toBe(true);
    const raw = fs.readFileSync(res.shortcutPath);
    expect(raw[0]).toBe(0xff);
    expect(raw[1]).toBe(0xfe);
    const script = raw.subarray(2).toString('utf16le');
    expect(script).toContain('WScript.Shell');
    expect(script).toContain('fso.FileExists');
    expect(script).toContain('npx -y @aquelity/airbrowse@latest');
    expect(script).toContain('ui --app');
  });

  it('creates Linux .desktop entry', () => {
    const desktopDir = createTempDir();
    const res = installDesktopShortcut({
      desktopDir,
      platform: 'linux',
      nodePath: '/usr/bin/node',
      cliEntryPath: '/opt/airbrowse/dist/index.js',
    });

    expect(res.label).toBe('AirBrowse Console.desktop');
    expect(fs.existsSync(res.shortcutPath)).toBe(true);
    const content = fs.readFileSync(res.shortcutPath, 'utf-8');
    expect(content).toContain('[Desktop Entry]');
    expect(content).toContain('Terminal=false');
  });
});
