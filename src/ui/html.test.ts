import { describe, expect, it } from 'vitest';
import { buildDashboardHtml } from './html.js';

describe('dashboard HTML regression guards', () => {
  const html = buildDashboardHtml({
    token: 'test-token',
    initialLang: 'zh-CN',
    version: '0.1.4',
  });

  it('defines every CSS custom property referenced without a fallback', () => {
    const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
    expect(styleMatch).not.toBeNull();
    const css = styleMatch![1];

    const defined = new Set<string>();
    for (const m of css.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
      defined.add(m[1]);
    }

    const undefinedVars = new Set<string>();
    for (const m of html.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(,)?/g)) {
      const varName = m[1];
      const hasFallback = Boolean(m[2]);
      if (!hasFallback && !defined.has(varName)) {
        undefinedVars.add(varName);
      }
    }

    expect(Array.from(undefinedVars)).toEqual([]);
  });

  it('uses real 7-day decision call bars and removes hardcoded quota badge from CALLS card', () => {
    expect(html).not.toContain('id="val-quota-pct"');
    expect(html).not.toContain('[6, 8, 7, 10, 9, 14, 20]');
    expect(html).toContain('maxDecisionCalls7d');
    expect(html).toContain("kpiCostSub: (tok) => '累计输入 ' + tok + ' tokens'");
  });

  it('keeps multi-step funnel bound to multi-step scoped metrics and aligned update UI', () => {
    expect(html).toContain('s.multiStepAiCalls');
    expect(html).toContain('s.multiStepDecisionInputTokens');
    expect(html).toContain("updateBtnUpgradeTo: '升级'");
    expect(html).toContain("updateBtnUpgradeTo: 'Upgrade'");
    expect(html).toContain('.about-update-box .btn { height: 28px;');
    expect(html).toContain('.update-status-pill { display: inline-flex; align-items: center; height: 28px;');
  });

  it('includes V1.1 optional Decision AI controls, 2-layer adaptive layout, and valid inline JS', () => {
    expect(html).toContain('id="inp-decision-enabled"');
    expect(html).toContain('id="mcp-key-check-modal"');
    expect(html).toContain('id="card-kpi-payload-top"');
    expect(html).toContain('.trend-distill-grid.full-width');
    expect(html).toContain('funnelDistillLblTwoLayer');
    expect(html).toContain('funnelDecLblTwoLayer');
    expect(html).toContain('multiStepAgentHandoffCalls');

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    // Parse inline JS to ensure zero syntax errors after template edits
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });
});
