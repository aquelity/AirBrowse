import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ensureBackgroundBridgeDaemon,
  resolveBridgeDaemonCliEntry,
  type SpawnDetachedLike,
} from './bridge-daemon.js';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-bridge-daemon-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('background bridge daemon', () => {
  it('returns disabled when port <= 0 without spawning anything', async () => {
    const homeDir = makeTempDir();
    let spawned = false;
    const mockSpawn: SpawnDetachedLike = () => {
      spawned = true;
      return { unref: () => {} };
    };

    const res = await ensureBackgroundBridgeDaemon({
      homeDir,
      port: 0,
      spawnImpl: mockSpawn,
    });

    expect(res).toEqual({ started: false, alreadyRunning: false, reason: 'disabled' });
    expect(spawned).toBe(false);
  });

  it('skips spawning when a healthy bridge is already listening and forceRestart is false', async () => {
    const homeDir = makeTempDir();
    let spawned = false;
    const mockSpawn: SpawnDetachedLike = () => {
      spawned = true;
      return { unref: () => {} };
    };

    const res = await ensureBackgroundBridgeDaemon({
      homeDir,
      port: 19384,
      cliEntryPath: '/fake/dist/index.js',
      spawnImpl: mockSpawn,
      probeImpl: async () => ({
        running: true,
        port: 19384,
        connected: true,
        allowAiControl: true,
        managedTabs: [],
      }),
    });

    expect(res).toEqual({ started: false, alreadyRunning: true });
    expect(spawned).toBe(false);
  });

  it('spawns a detached windowsHide headless daemon and unrefs it when no bridge is running', async () => {
    const homeDir = makeTempDir();
    const calls: Array<{
      command: string;
      args: readonly string[];
      options: { detached: boolean; stdio: 'ignore'; windowsHide: boolean };
    }> = [];
    let unrefCalled = false;

    const mockSpawn: SpawnDetachedLike = (command, args, options) => {
      calls.push({ command, args, options });
      return {
        unref: () => {
          unrefCalled = true;
        },
        pid: 4242,
      };
    };

    const res = await ensureBackgroundBridgeDaemon({
      homeDir,
      port: 19384,
      nodePath: '/custom/node',
      cliEntryPath: '/custom/dist/index.js',
      spawnImpl: mockSpawn,
      probeImpl: async () => null,
    });

    expect(res).toEqual({ started: true, alreadyRunning: false });
    expect(unrefCalled).toBe(true);
    expect(calls).toEqual([
      {
        command: '/custom/node',
        args: ['/custom/dist/index.js', 'bridge-daemon'],
        options: {
          detached: true,
          stdio: 'ignore',
          windowsHide: true,
        },
      },
    ]);
  });

  it('requests authenticated shutdown and spawns replacement when forceRestart is true', async () => {
    const homeDir = makeTempDir();
    let probeCalls = 0;
    let shutdownCalled = false;
    let spawned = false;

    const mockSpawn: SpawnDetachedLike = () => {
      spawned = true;
      return { unref: () => {} };
    };

    const res = await ensureBackgroundBridgeDaemon({
      homeDir,
      port: 19384,
      forceRestart: true,
      cliEntryPath: '/custom/dist/index.js',
      spawnImpl: mockSpawn,
      probeImpl: async () => {
        probeCalls += 1;
        // First probe sees running old bridge; second probe sees port released
        if (probeCalls === 1) {
          return {
            running: true,
            port: 19384,
            connected: false,
            allowAiControl: true,
            managedTabs: [],
          };
        }
        return null;
      },
      shutdownImpl: async () => {
        shutdownCalled = true;
        return true;
      },
    });

    expect(shutdownCalled).toBe(true);
    expect(spawned).toBe(true);
    expect(res).toEqual({ started: true, alreadyRunning: false, restarted: true });
  });

  it('rejects non-JS dev entries like .ts files in resolveBridgeDaemonCliEntry', () => {
    const dir = makeTempDir();
    const tsFile = path.join(dir, 'index.ts');
    const jsFile = path.join(dir, 'index.js');
    fs.writeFileSync(tsFile, '// ts', 'utf-8');
    fs.writeFileSync(jsFile, '// js', 'utf-8');

    expect(resolveBridgeDaemonCliEntry(tsFile)).toBeNull();
    expect(resolveBridgeDaemonCliEntry(jsFile)).toBe(jsFile);
  });
});
