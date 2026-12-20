import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { buildDashboardHtml } from './html.js';
import { readUiState, startUiServer } from './server.js';

describe('dashboard html integrity', () => {
  it('generates syntactically valid inline script with all referenced element IDs present', () => {
    const html = buildDashboardHtml({
      token: 'test-token-123',
      initialLang: 'zh-CN',
      version: '0.1.0',
    });

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).toBeTruthy();
    const scriptBody = scriptMatch![1];

    // Verify zero JS syntax errors in generated inline script
    expect(() => new vm.Script(scriptBody)).not.toThrow();

    // Verify all static document.getElementById('...') targets exist in the HTML
    const idRefs = Array.from(scriptBody.matchAll(/getElementById\('([^']+)'\)/g)).map((m) => m[1]);
    const uniqueRefs = Array.from(new Set(idRefs));
    for (const id of uniqueRefs) {
      expect(html, `Missing element id="${id}" in dashboard HTML`).toContain(`id="${id}"`);
    }
  });

  it("auto-shows What's New after upgrade and persists seen state across ephemeral port restarts", async () => {
    const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-ui-e2e-'));
    const prevHome = process.env.AIRBROWSE_HOME;
    process.env.AIRBROWSE_HOME = tmpHome;
    // Simulate an existing v1.0.0 user upgrading (config.json exists, no ui-state.json yet)
    fs.writeFileSync(path.join(tmpHome, 'config.json'), JSON.stringify({ browser: { extensionBridgePort: 0 } }), 'utf-8');

    try {
      const first = await startUiServer({ lang: 'zh-CN', openBrowser: false });
      try {
        const firstUrl = new URL(first.url);
        const token = firstUrl.searchParams.get('token') ?? '';
        const res1 = await fetch(first.url);
        expect(res1.status).toBe(200);
        const html1 = await res1.text();
        expect(html1).toContain('const AUTO_SHOW_WHATS_NEW = true;');

        const seenRes = await fetch(`${firstUrl.origin}/api/ui/whats-new-seen`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-AirBrowse-Token': token,
          },
          body: JSON.stringify({}),
        });
        expect(seenRes.status).toBe(200);
        const seenBody = (await seenRes.json()) as { ok: boolean; lastSeenVersion: string };
        expect(seenBody.ok).toBe(true);
        expect(readUiState(tmpHome).lastSeenVersion).toBe(seenBody.lastSeenVersion);

        // Refreshing same session should no longer auto-show
        const res1After = await fetch(first.url);
        expect(await res1After.text()).toContain('const AUTO_SHOW_WHATS_NEW = false;');
      } finally {
        await first.close();
      }

      // Restart server on a new ephemeral port -> should remain suppressed
      const second = await startUiServer({ lang: 'zh-CN', openBrowser: false });
      try {
        const res2 = await fetch(second.url);
        expect(res2.status).toBe(200);
        expect(await res2.text()).toContain('const AUTO_SHOW_WHATS_NEW = false;');
      } finally {
        await second.close();
      }
    } finally {
      if (prevHome === undefined) delete process.env.AIRBROWSE_HOME;
      else process.env.AIRBROWSE_HOME = prevHome;
      fs.rmSync(tmpHome, { recursive: true, force: true });
    }
  });
});
