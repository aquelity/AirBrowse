import { afterEach, describe, expect, it } from 'vitest';
import {
  checkForUpdates,
  clearUpdateCache,
  compareSemver,
  detectPackageManager,
  getUpgradeCommand,
  runGlobalUpgrade,
  type ExecFileLike,
} from './checker.js';

afterEach(() => {
  clearUpdateCache();
});

describe('version update checker', () => {
  it('detects pnpm vs npm global installation paths', () => {
    expect(
      detectPackageManager(
        'C:\\Users\\wwwed\\AppData\\Local\\pnpm\\global\\5\\node_modules\\@aquelity\\airbrowse\\dist\\cli.js'
      )
    ).toBe('pnpm');
    expect(
      detectPackageManager('/Users/dev/Library/pnpm/global/5/node_modules/@aquelity/airbrowse/dist/cli.js')
    ).toBe('pnpm');
    expect(detectPackageManager('/usr/local/lib/node_modules/@aquelity/airbrowse/dist/cli.js')).toBe('npm');
    expect(getUpgradeCommand('@aquelity/airbrowse', 'pnpm')).toBe('pnpm add -g @aquelity/airbrowse@latest');
    expect(getUpgradeCommand('@aquelity/airbrowse', 'npm')).toBe('npm install -g @aquelity/airbrowse@latest');
  });

  it('uses shell: true on Windows and invokes matching package manager', async () => {
    const calls: Array<{ file: string; args: readonly string[]; shell?: boolean }> = [];
    const mockExec: ExecFileLike = async (file, args, options) => {
      calls.push({ file, args, shell: options.shell });
      return { stdout: 'ok', stderr: '' };
    };

    const winPnpm = await runGlobalUpgrade({
      platform: 'win32',
      packageManager: 'pnpm',
      execFileImpl: mockExec,
      hasDesktopShortcut: () => false,
    });
    expect(winPnpm.ok).toBe(true);
    expect(winPnpm.command).toBe('pnpm add -g @aquelity/airbrowse@latest');
    expect(calls[0]).toEqual({
      file: 'pnpm.cmd',
      args: ['add', '-g', '@aquelity/airbrowse@latest'],
      shell: true,
    });
    expect(calls[1]).toEqual({
      file: 'airbrowse.cmd',
      args: ['bridge-daemon', '--restart'],
      shell: true,
    });

    const winNpm = await runGlobalUpgrade({
      platform: 'win32',
      packageManager: 'npm',
      execFileImpl: mockExec,
      hasDesktopShortcut: () => false,
    });
    expect(winNpm.ok).toBe(true);
    expect(calls[2]).toEqual({
      file: 'npm.cmd',
      args: ['install', '-g', '@aquelity/airbrowse@latest'],
      shell: true,
    });
    expect(calls[3]).toEqual({
      file: 'airbrowse.cmd',
      args: ['bridge-daemon', '--restart'],
      shell: true,
    });

    const macNpm = await runGlobalUpgrade({
      platform: 'darwin',
      packageManager: 'npm',
      execFileImpl: mockExec,
      hasDesktopShortcut: () => false,
    });
    expect(macNpm.ok).toBe(true);
    expect(calls[4]).toEqual({
      file: 'npm',
      args: ['install', '-g', '@aquelity/airbrowse@latest'],
      shell: false,
    });
    expect(calls[5]).toEqual({
      file: 'airbrowse',
      args: ['bridge-daemon', '--restart'],
      shell: false,
    });
    expect(calls).toHaveLength(6);
  });

  it('silently refreshes shortcut and restarts bridge daemon after upgrade without failing on helper errors', async () => {
    const calls: Array<{ file: string; args: readonly string[]; shell?: boolean }> = [];
    const mockExec: ExecFileLike = async (file, args, options) => {
      calls.push({ file, args, shell: options.shell });
      if (file === 'airbrowse.cmd') {
        throw new Error('helper command failed');
      }
      return { stdout: 'ok', stderr: '' };
    };

    const res = await runGlobalUpgrade({
      platform: 'win32',
      packageManager: 'pnpm',
      execFileImpl: mockExec,
      hasDesktopShortcut: () => true,
    });

    expect(res.ok).toBe(true);
    expect(calls).toEqual([
      { file: 'pnpm.cmd', args: ['add', '-g', '@aquelity/airbrowse@latest'], shell: true },
      { file: 'airbrowse.cmd', args: ['start', '--no-open'], shell: true },
      { file: 'airbrowse.cmd', args: ['bridge-daemon', '--restart'], shell: true },
    ]);
  });

  it('compares semver versions accurately including prereleases', () => {
    expect(compareSemver('0.1.0', '0.1.1')).toBe(1);
    expect(compareSemver('0.1.0', '0.2.0')).toBe(1);
    expect(compareSemver('0.1.0', '1.0.0')).toBe(1);
    expect(compareSemver('0.1.0', '0.1.0')).toBe(0);
    expect(compareSemver('0.2.0', '0.1.9')).toBe(-1);
    expect(compareSemver('v0.1.0-beta.1', '0.1.0')).toBe(1);
    expect(compareSemver('0.1.0', '0.1.0-beta.1')).toBe(-1);
  });

  it('detects available update and caches result unless force is true', async () => {
    let calls = 0;
    const mockFetch = (async () => {
      calls += 1;
      return new Response(JSON.stringify({ version: calls === 1 ? '0.2.0' : '0.3.0' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    const first = await checkForUpdates({ currentVersion: '0.1.0', fetchImpl: mockFetch, now: 1000 });
    expect(first.status).toBe('update_available');
    expect(first.hasUpdate).toBe(true);
    expect(first.latestVersion).toBe('0.2.0');

    const cached = await checkForUpdates({ currentVersion: '0.1.0', fetchImpl: mockFetch, now: 2000 });
    expect(cached.latestVersion).toBe('0.2.0');
    expect(calls).toBe(1);

    const forced = await checkForUpdates({ currentVersion: '0.1.0', force: true, fetchImpl: mockFetch, now: 3000 });
    expect(forced.latestVersion).toBe('0.3.0');
    expect(calls).toBe(2);
  });

  it('handles 404 or offline errors gracefully without throwing', async () => {
    const notFoundFetch = (async () => new Response('Not Found', { status: 404 })) as typeof fetch;
    const res404 = await checkForUpdates({ currentVersion: '0.1.0', force: true, fetchImpl: notFoundFetch });
    expect(res404.status).toBe('unavailable');
    expect(res404.hasUpdate).toBe(false);
    expect(res404.latestVersion).toBeNull();

    const offlineFetch = (async () => {
      throw new Error('network down');
    }) as typeof fetch;
    const resOffline = await checkForUpdates({ currentVersion: '0.1.0', force: true, fetchImpl: offlineFetch });
    expect(resOffline.status).toBe('unavailable');
    expect(resOffline.hasUpdate).toBe(false);
    expect(resOffline.error).toContain('network down');
  });
});
