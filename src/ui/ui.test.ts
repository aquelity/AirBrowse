import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { buildDashboardHtml } from './html.js';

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
});
