import { describe, expect, it } from 'vitest';
import { estimateTokens, formatCandidateLine, selectCandidatesWithinBudget } from './index.js';

describe('distiller basics and modal scope fallback', () => {
  it('formats compact candidate lines within token budget', () => {
    const line = formatCandidateLine({
      id: 'e1',
      role: 'button',
      name: '保存',
      contextAnchor: 'modal "新建"',
      disabled: false,
      frameIndex: 0,
    });
    expect(line).toBe('[e1] button "保存" (in:modal "新建")');
    expect(estimateTokens(line)).toBeLessThan(30);
  });

  it('falls back to page scope when action is fill and modal has no fillable inputs', () => {
    const res = selectCandidatesWithinBudget(
      [
        {
          id: 'e1',
          frameIndex: 0,
          frameUrl: 'https://example.com',
          tagName: 'a',
          role: 'menuitem',
          name: 'Launch a product',
          contextAnchor: 'modal',
          disabled: false,
          inViewport: true,
          inModal: true,
          fingerprint: { tagName: 'a', role: 'menuitem', name: 'Launch a product', disabled: false },
        },
        {
          id: 'e2',
          frameIndex: 0,
          frameUrl: 'https://example.com',
          tagName: 'input',
          role: 'textbox',
          name: 'Product URL',
          contextAnchor: 'New launch',
          inputType: 'url',
          disabled: false,
          inViewport: true,
          inModal: false,
          fingerprint: { tagName: 'input', role: 'textbox', name: 'Product URL', disabled: false },
        },
      ],
      {
        intent: 'Product URL',
        action: 'fill',
        hasVisibleModal: true,
        maxCandidates: 60,
        maxDistillTokens: 3000,
        headerText: 'Page: "New Launch" | URL: https://example.com/new',
      }
    );

    expect(res.scope).toBe('page');
    expect(res.selected.some((c) => c.id === 'e2')).toBe(true);
    expect(res.modalCandidateCount).toBe(1);
    expect(res.pageBodyCandidateCount).toBe(1);
  });
});
