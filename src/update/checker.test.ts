import { afterEach, describe, expect, it } from 'vitest';
import { checkForUpdates, clearUpdateCache, compareSemver } from './checker.js';

afterEach(() => {
  clearUpdateCache();
});

describe('version update checker', () => {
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
