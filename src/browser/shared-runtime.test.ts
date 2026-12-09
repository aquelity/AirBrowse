import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  allocateLocalDebugPort,
  clearSharedRuntime,
  isLocalCdpAlive,
  readSharedRuntime,
  writeSharedRuntime,
} from './shared-runtime.js';

const tempDirs: string[] = [];

function createTempProfileDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-shared-'));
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

describe('shared browser runtime helpers', () => {
  it('persists, reads, and safely clears runtime metadata with port guard', () => {
    const profileDir = createTempProfileDir();
    const port = 19222;

    expect(readSharedRuntime(profileDir)).toBeNull();

    writeSharedRuntime(profileDir, {
      port,
      pid: process.pid,
      headless: false,
      channel: 'chrome',
      startedAt: '2026-12-09T00:00:00.000Z',
    });

    const loaded = readSharedRuntime(profileDir);
    expect(loaded).toEqual({
      port,
      pid: process.pid,
      headless: false,
      channel: 'chrome',
      startedAt: '2026-12-09T00:00:00.000Z',
    });

    // Clearing with a mismatched expectedPort leaves the current owner's file intact
    clearSharedRuntime(profileDir, port + 1);
    expect(readSharedRuntime(profileDir)?.port).toBe(port);

    // Clearing with matching port removes the runtime file
    clearSharedRuntime(profileDir, port);
    expect(readSharedRuntime(profileDir)).toBeNull();
  });

  it('returns null gracefully on corrupt or invalid runtime metadata', () => {
    const profileDir = createTempProfileDir();
    const runtimePath = path.join(profileDir, '.airbrowse-runtime.json');

    fs.writeFileSync(runtimePath, '{invalid-json', 'utf-8');
    expect(readSharedRuntime(profileDir)).toBeNull();

    fs.writeFileSync(runtimePath, JSON.stringify({ port: -1, pid: 123 }), 'utf-8');
    expect(readSharedRuntime(profileDir)).toBeNull();
  });

  it('handles port allocation and dead local CDP checks without throwing', async () => {
    const allocated = await allocateLocalDebugPort();
    expect(allocated === null || (typeof allocated === 'number' && allocated > 0)).toBe(true);

    // An invalid/unassigned port should cleanly return false
    expect(await isLocalCdpAlive(0, 150)).toBe(false);
  });
});
