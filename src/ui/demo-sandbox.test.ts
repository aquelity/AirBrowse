import { describe, expect, it } from 'vitest';
import { buildDemoSandboxHtml } from './demo-sandbox.js';

describe('local sandbox demo page', () => {
  it('generates realistic >15KB HTML with all 5 interactive form controls and submit handler', () => {
    const html = buildDemoSandboxHtml();
    expect(Buffer.byteLength(html, 'utf-8')).toBeGreaterThan(15_000);
    expect(html).toContain('id="demo-project"');
    expect(html).toContain('id="demo-owner"');
    expect(html).toContain('id="demo-env"');
    expect(html).toContain('id="demo-notify"');
    expect(html).toContain('id="demo-submit"');
    expect(html).toContain('id="demo-result"');
    expect(html).toContain('Ticket #AB-2026 Created');
  });
});
