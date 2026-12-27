import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ExtensionBridgeClient } from './extension-bridge.js';
import { ExtensionPage } from './extension-page.js';

describe('ExtensionPage non-focus-stealing background interactions', () => {
  function createMockClient() {
    const calls: Array<{ method: string; params: Record<string, unknown> }> = [];
    const client = {
      sendCommand: async (method: string, params: Record<string, unknown>) => {
        calls.push({ method, params });
        if (method === 'cdpCommand' && params.method === 'Runtime.evaluate') {
          const expr = String((params.params as { expression?: string } | undefined)?.expression ?? '');
          if (expr.includes('window.location.href')) {
            return { result: { value: { url: 'https://example.com/app', title: 'Example' } } };
          }
          return { result: { value: true } };
        }
        return {};
      },
    } as unknown as ExtensionBridgeClient;
    return { client, calls };
  }

  it('dispatches click, wheel, keyboard press, and insertText via DOM Runtime.evaluate without CDP Input.* commands', async () => {
    const { client, calls } = createMockClient();
    const page = new ExtensionPage(client, {
      tabId: 42,
      url: 'https://example.com',
      title: 'Example',
      ownedByAi: true,
    });

    await page.locator('#submit-btn').click();
    await page.mouse.wheel(0, 320);
    await page.locator('#search-input').press('Enter');
    await page.keyboard.press('Meta+a');
    await page.keyboard.press('Backspace');
    await page.keyboard.insertText('hello');

    const cdpMethods = calls
      .filter((c) => c.method === 'cdpCommand')
      .map((c) => String(c.params.method));

    expect(cdpMethods.length).toBeGreaterThan(0);
    expect(cdpMethods.every((m) => m === 'Runtime.evaluate')).toBe(true);
    expect(cdpMethods).not.toContain('Input.dispatchMouseEvent');
    expect(cdpMethods).not.toContain('Input.dispatchKeyEvent');
    expect(cdpMethods).not.toContain('Input.insertText');
  });

  it('keeps background screenshot capture and activateTab non-intrusive in extension/background.js', () => {
    const bgSrc = fs.readFileSync(path.resolve(process.cwd(), 'extension/background.js'), 'utf-8');
    expect(bgSrc).toContain('if (settings.openInBackground && params.force !== true)');
    expect(bgSrc).toContain('if (!settings.openInBackground)');
    expect(bgSrc).toContain('lastUserActiveTabByWindow');
  });
});
