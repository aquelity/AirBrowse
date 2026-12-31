import type { Page } from 'playwright-core';

export const CAPSULE_HOST_ID = '__airbrowse_takeover_capsule__';
export const CAPSULE_HOST_ATTR = 'data-airbrowse-overlay';

export type CapsuleLang = 'zh-CN' | 'en' | 'auto';

export interface TakeoverCapsuleOptions {
  savedTokens?: number;
  lang?: CapsuleLang;
  showDetach?: boolean;
}

function resolveCapsuleLang(lang?: CapsuleLang): 'zh-CN' | 'en' {
  if (lang === 'en' || lang === 'zh-CN') return lang;
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale || '';
    return locale.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
  } catch {
    return 'zh-CN';
  }
}

/**
 * Pure ES5-compatible browser script string (safe for Playwright page.evaluate and CDP Runtime.evaluate,
 * immune to tsx/esbuild __name injection). Renders a Shadow DOM isolated AirBrowse takeover capsule
 * at the top-center of the page with live requestAnimationFrame (~400ms) rolling saved tokens,
 * hover auto-dodge, and optional one-click detach via CDP Runtime.addBinding.
 */
export const CAPSULE_RUNTIME_SCRIPT = `(function(opts) {
  try {
    if (!document || !document.documentElement) return false;
    opts = opts || {};
    var HOST_ID = '${CAPSULE_HOST_ID}';
    var HOST_ATTR = '${CAPSULE_HOST_ATTR}';
    var lang = opts.lang === 'en' ? 'en' : 'zh-CN';
    var showDetach = Boolean(opts.showDetach);
    var initialTokens = Math.max(0, Math.round(Number(opts.savedTokens) || 0));

    function formatTokens(n) {
      n = Math.max(0, Math.round(Number(n) || 0));
      if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
      if (n >= 10000) return (n / 1000).toFixed(1) + 'K';
      return n.toLocaleString();
    }

    function getCopy(l) {
      if (l === 'en') {
        return {
          status: 'AirBrowse Active',
          savedPrefix: 'Saved',
          unit: 'tokens',
          detach: 'Release',
          detachTitle: 'Stop AirBrowse from controlling this tab'
        };
      }
      return {
        status: 'AirBrowse 已接管',
        savedPrefix: '本页省',
        unit: 'tokens',
        detach: '解除',
        detachTitle: '停止 AI 接管当前标签页'
      };
    }

    var existingApi = window.__airbrowseCapsuleApi;
    var existingHost = document.getElementById(HOST_ID);
    if (existingHost && existingApi && typeof existingApi.update === 'function') {
      existingApi.update(initialTokens, 0, lang);
      return true;
    }
    if (existingHost) {
      existingHost.remove();
    }

    function applyStyles(el, map) {
      if (!el || !el.style) return;
      for (var k in map) {
        if (Object.prototype.hasOwnProperty.call(map, k)) {
          try { el.style[k] = map[k]; } catch (e) {}
        }
      }
    }

    var host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute(HOST_ATTR, '1');
    applyStyles(host, {
      all: 'initial',
      position: 'fixed',
      top: '12px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '2147483647',
      pointerEvents: 'auto',
      transition: 'left 240ms cubic-bezier(0.22,1,0.36,1), right 240ms cubic-bezier(0.22,1,0.36,1), transform 240ms cubic-bezier(0.22,1,0.36,1), opacity 180ms ease'
    });

    var shadow = host.attachShadow({ mode: 'open' });
    var cssText = [
      ':host { all: initial; }',
      '.ab-pill {',
      '  display: inline-flex; align-items: center; gap: 9px;',
      '  padding: 6px 14px 6px 10px; border-radius: 999px;',
      '  background: rgba(15, 23, 42, 0.88); color: #f8fafc;',
      '  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
      '  border: 1px solid rgba(16, 185, 129, 0.42);',
      '  box-shadow: 0 6px 20px rgba(2, 6, 23, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.08);',
      '  font-family: system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;',
      '  font-size: 12.5px; line-height: 1.3; white-space: nowrap; user-select: none;',
      '}',
      '.ab-logo { width: 24px; height: 24px; flex-shrink: 0; display: block; }',
      '.ab-dot {',
      '  width: 6px; height: 6px; border-radius: 50%; background: #10b981; flex-shrink: 0;',
      '  box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.65);',
      '  animation: abPulse 2.1s infinite;',
      '}',
      '@keyframes abPulse {',
      '  0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.65); }',
      '  70% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }',
      '  100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }',
      '}',
      '.ab-status { font-weight: 600; letter-spacing: -0.01em; color: #f8fafc; }',
      '.ab-sep { width: 1px; height: 13px; background: rgba(148, 163, 184, 0.35); flex-shrink: 0; }',
      '.ab-tokens {',
      '  display: inline-flex; align-items: baseline; gap: 3px;',
      '  color: #cbd5e1; font-size: 12px;',
      '}',
      '.ab-num {',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;',
      '  font-variant-numeric: tabular-nums; font-weight: 700; color: #34d399;',
      '  transition: color 220ms ease, text-shadow 220ms ease;',
      '}',
      '.ab-num.is-bump { color: #a7f3d0; text-shadow: 0 0 10px rgba(52, 211, 153, 0.75); }',
      '.ab-detach {',
      '  margin-left: 2px; border: 0; border-radius: 999px;',
      '  padding: 3px 10px; font-family: inherit; font-size: 11.5px; font-weight: 600;',
      '  background: rgba(255, 255, 255, 0.10); color: #e2e8f0; cursor: pointer;',
      '  transition: background-color 140ms ease, color 140ms ease;',
      '}',
      '.ab-detach:hover { background: rgba(239, 68, 68, 0.85); color: #ffffff; }'
    ].join('\\n');

    var sheetApplied = false;
    try {
      if (typeof CSSStyleSheet === 'function' && 'adoptedStyleSheets' in shadow) {
        var sheet = new CSSStyleSheet();
        sheet.replaceSync(cssText);
        shadow.adoptedStyleSheets = [sheet];
        sheetApplied = true;
      }
    } catch (e) {}
    if (!sheetApplied) {
      var style = document.createElement('style');
      style.textContent = cssText;
      shadow.appendChild(style);
    }

    var copy = getCopy(lang);
    var pill = document.createElement('div');
    pill.className = 'ab-pill';
    applyStyles(pill, {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '9px',
      padding: '6px 14px 6px 10px',
      borderRadius: '999px',
      background: 'rgba(15, 23, 42, 0.88)',
      color: '#f8fafc',
      backdropFilter: 'blur(12px)',
      webkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(16, 185, 129, 0.42)',
      boxShadow: '0 6px 20px rgba(2, 6, 23, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      fontFamily: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: '12.5px',
      lineHeight: '1.3',
      whiteSpace: 'nowrap',
      userSelect: 'none'
    });

    // Build official AirBrowse brand mark SVG via DOM APIs (Trusted Types & strict CSP safe, zero innerHTML)
    function svgEl(tag, attrs, kids) {
      var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      if (attrs) {
        for (var k in attrs) {
          if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]);
        }
      }
      if (kids) {
        for (var i = 0; i < kids.length; i++) el.appendChild(kids[i]);
      }
      return el;
    }
    function svgStops(list) {
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        var a = { offset: s[0], 'stop-color': s[1] };
        if (s[2] !== undefined) a['stop-opacity'] = s[2];
        out.push(svgEl('stop', a));
      }
      return out;
    }
    var logoEl = svgEl('svg', { 'class': 'ab-logo', width: '24', height: '24', viewBox: '52 52 408 408', fill: 'none', 'aria-hidden': 'true' }, [
      svgEl('defs', null, [
        svgEl('path', { id: 'ab-pane', d: 'M 64.5 356.4 L 122.5 189.6 Q 131 165 154.8 154.6 L 357.2 66.4 Q 381 56 372.5 80.6 L 314.5 247.4 Q 306 272 282.2 282.4 L 79.8 370.6 Q 56 381 64.5 356.4 Z' }),
        svgEl('clipPath', { id: 'ab-clip-back' }, [svgEl('use', { href: '#ab-pane' })]),
        svgEl('clipPath', { id: 'ab-clip-front' }, [svgEl('use', { href: '#ab-pane', transform: 'translate(75 75)' })]),
        svgEl('linearGradient', { id: 'ab-back-fill', x1: '60', y1: '380', x2: '380', y2: '60', gradientUnits: 'userSpaceOnUse' }, svgStops([['0%', '#1E293B'], ['52%', '#334155'], ['100%', '#475569']])),
        svgEl('linearGradient', { id: 'ab-back-edge', x1: '130', y1: '165', x2: '310', y2: '275', gradientUnits: 'userSpaceOnUse' }, svgStops([['0%', '#CBD5E1', '0.65'], ['50%', '#94A3B8', '0.3'], ['100%', '#1E293B', '0.6']])),
        svgEl('linearGradient', { id: 'ab-front-fill', x1: '131', y1: '456', x2: '456', y2: '131', gradientUnits: 'userSpaceOnUse' }, svgStops([['0%', '#059669', '0.94'], ['50%', '#10B981', '0.90'], ['100%', '#14D4A0', '0.92']])),
        svgEl('radialGradient', { id: 'ab-overlap-glow', cx: '250', cy: '252', r: '165', gradientUnits: 'userSpaceOnUse' }, svgStops([['0%', '#7AF7E8', '0.88'], ['36%', '#38BDF8', '0.56'], ['76%', '#14B8A6', '0.20'], ['100%', '#059669', '0']])),
        svgEl('linearGradient', { id: 'ab-front-sheen', x1: '195', y1: '225', x2: '390', y2: '355', gradientUnits: 'userSpaceOnUse' }, svgStops([['0%', '#FFFFFF', '0.22'], ['40%', '#FFFFFF', '0.04'], ['100%', '#FFFFFF', '0']])),
        svgEl('linearGradient', { id: 'ab-front-edge', x1: '206', y1: '240', x2: '381', y2: '347', gradientUnits: 'userSpaceOnUse' }, svgStops([['0%', '#CCFBF1', '0.82'], ['52%', '#34D399', '0.45'], ['100%', '#047857', '0.48']]))
      ]),
      svgEl('use', { href: '#ab-pane', fill: 'url(#ab-back-fill)', stroke: 'url(#ab-back-edge)', 'stroke-width': '6' }),
      svgEl('use', { href: '#ab-pane', transform: 'translate(75 75)', fill: 'url(#ab-front-fill)' }),
      svgEl('g', { 'clip-path': 'url(#ab-clip-front)' }, [
        svgEl('g', { 'clip-path': 'url(#ab-clip-back)' }, [svgEl('rect', { x: '120', y: '120', width: '275', height: '275', fill: 'url(#ab-overlap-glow)' })]),
        svgEl('use', { href: '#ab-pane', fill: 'none', stroke: '#E0F2FE', 'stroke-opacity': '0.35', 'stroke-width': '6' })
      ]),
      svgEl('use', { href: '#ab-pane', transform: 'translate(75 75)', fill: 'url(#ab-front-sheen)', stroke: 'url(#ab-front-edge)', 'stroke-width': '6' })
    ]);
    applyStyles(logoEl, { width: '24px', height: '24px', flexShrink: '0', display: 'block' });

    var dot = document.createElement('span');
    dot.className = 'ab-dot';
    applyStyles(dot, {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      background: '#10b981',
      flexShrink: '0',
      display: 'inline-block'
    });

    var statusEl = document.createElement('span');
    statusEl.className = 'ab-status';
    statusEl.textContent = copy.status;
    applyStyles(statusEl, { fontWeight: '600', letterSpacing: '-0.01em', color: '#f8fafc' });

    var sep = document.createElement('span');
    sep.className = 'ab-sep';
    applyStyles(sep, { width: '1px', height: '13px', background: 'rgba(148, 163, 184, 0.35)', flexShrink: '0', display: 'inline-block' });

    var tokWrap = document.createElement('span');
    tokWrap.className = 'ab-tokens';
    applyStyles(tokWrap, { display: 'inline-flex', alignItems: 'baseline', gap: '3px', color: '#cbd5e1', fontSize: '12px' });
    var prefixEl = document.createElement('span');
    prefixEl.textContent = copy.savedPrefix;
    var numEl = document.createElement('span');
    numEl.className = 'ab-num';
    numEl.textContent = formatTokens(initialTokens);
    applyStyles(numEl, {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      fontVariantNumeric: 'tabular-nums',
      fontWeight: '700',
      color: '#34d399',
      transition: 'color 220ms ease, text-shadow 220ms ease'
    });
    var unitEl = document.createElement('span');
    unitEl.textContent = copy.unit;
    tokWrap.appendChild(prefixEl);
    tokWrap.appendChild(numEl);
    tokWrap.appendChild(unitEl);

    pill.appendChild(logoEl);
    pill.appendChild(dot);
    pill.appendChild(statusEl);
    pill.appendChild(sep);
    pill.appendChild(tokWrap);

    var detachBtn = null;
    if (showDetach) {
      detachBtn = document.createElement('button');
      detachBtn.type = 'button';
      detachBtn.className = 'ab-detach';
      detachBtn.textContent = copy.detach;
      detachBtn.title = copy.detachTitle;
      applyStyles(detachBtn, {
        marginLeft: '2px',
        border: '0',
        borderRadius: '999px',
        padding: '3px 10px',
        fontFamily: 'inherit',
        fontSize: '11.5px',
        fontWeight: '600',
        background: 'rgba(255, 255, 255, 0.10)',
        color: '#e2e8f0',
        cursor: 'pointer',
        transition: 'background-color 140ms ease, color 140ms ease'
      });
      detachBtn.addEventListener('mouseenter', function() {
        applyStyles(detachBtn, { background: 'rgba(239, 68, 68, 0.85)', color: '#ffffff' });
      });
      detachBtn.addEventListener('mouseleave', function() {
        applyStyles(detachBtn, { background: 'rgba(255, 255, 255, 0.10)', color: '#e2e8f0' });
      });
      detachBtn.addEventListener('click', function(ev) {
        ev.stopPropagation();
        ev.preventDefault();
        try {
          if (typeof window.__airbrowseCapsuleAction === 'function') {
            window.__airbrowseCapsuleAction('detach');
          }
        } catch (e) {}
      });
      pill.appendChild(detachBtn);
    }

    // Hover auto-dodge: when user moves cursor over top-center capsule body (not the detach button),
    // smoothly slide capsule to top-right so underlying header nav remains unobstructed while detach stays clickable.
    var dodged = false;
    var dodgeCooldownUntil = 0;
    pill.addEventListener('mouseenter', function(ev) {
      if (detachBtn && ev.target === detachBtn) return;
      var now = Date.now();
      if (now < dodgeCooldownUntil) return;
      if (!dodged) {
        dodged = true;
        dodgeCooldownUntil = now + 900;
        host.style.left = 'auto';
        host.style.right = '14px';
        host.style.transform = 'none';
      }
    });
    pill.addEventListener('mouseleave', function() {
      if (dodged) {
        setTimeout(function() {
          if (!pill.matches(':hover')) {
            dodged = false;
            host.style.right = 'auto';
            host.style.left = '50%';
            host.style.transform = 'translateX(-50%)';
          }
        }, 2600);
      }
    });

    shadow.appendChild(pill);
    document.documentElement.appendChild(host);

    var currentValue = initialTokens;
    var animFrame = 0;
    var bumpTimer = 0;

    function animateTo(targetVal, delta) {
      targetVal = Math.max(0, Math.round(Number(targetVal) || 0));
      if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = 0;
      }
      if (delta > 0) {
        numEl.classList.add('is-bump');
        applyStyles(numEl, { color: '#a7f3d0', textShadow: '0 0 10px rgba(52, 211, 153, 0.75)' });
        if (bumpTimer) clearTimeout(bumpTimer);
        bumpTimer = setTimeout(function() {
          numEl.classList.remove('is-bump');
          applyStyles(numEl, { color: '#34d399', textShadow: 'none' });
        }, 520);
      }
      if (targetVal === currentValue) {
        numEl.textContent = formatTokens(targetVal);
        return;
      }
      var fromVal = currentValue;
      var startTs = performance.now();
      var duration = 420;
      function tick(now) {
        var p = Math.min(1, (now - startTs) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = Math.round(fromVal + (targetVal - fromVal) * eased);
        currentValue = val;
        numEl.textContent = formatTokens(val);
        if (p < 1) {
          animFrame = requestAnimationFrame(tick);
        } else {
          currentValue = targetVal;
          numEl.textContent = formatTokens(targetVal);
          animFrame = 0;
        }
      }
      animFrame = requestAnimationFrame(tick);
    }

    window.__airbrowseCapsuleApi = {
      update: function(nextTotal, delta, nextLang) {
        if (nextLang === 'zh-CN' || nextLang === 'en') {
          var nextCopy = getCopy(nextLang);
          statusEl.textContent = nextCopy.status;
          prefixEl.textContent = nextCopy.savedPrefix;
          unitEl.textContent = nextCopy.unit;
          if (detachBtn) {
            detachBtn.textContent = nextCopy.detach;
            detachBtn.title = nextCopy.detachTitle;
          }
        }
        var target = typeof nextTotal === 'number' && !isNaN(nextTotal)
          ? nextTotal
          : currentValue + Math.max(0, Math.round(Number(delta) || 0));
        animateTo(target, Math.max(0, Math.round(Number(delta) || 0)));
      },
      setVisible: function(visible) {
        host.style.display = visible ? '' : 'none';
      },
      remove: function() {
        if (animFrame) cancelAnimationFrame(animFrame);
        if (bumpTimer) clearTimeout(bumpTimer);
        host.remove();
        try { delete window.__airbrowseCapsuleApi; } catch (e) { window.__airbrowseCapsuleApi = undefined; }
      }
    };
    return true;
  } catch (e) {
    return false;
  }
})`;

export function buildCapsuleMountScript(options: TakeoverCapsuleOptions = {}): string {
  return `(${CAPSULE_RUNTIME_SCRIPT})(${JSON.stringify({
    savedTokens: Math.max(0, Math.round(options.savedTokens ?? 0)),
    lang: resolveCapsuleLang(options.lang),
    showDetach: Boolean(options.showDetach),
  })})`;
}

export function buildCapsuleUpdateScript(
  savedTokens: number,
  delta: number,
  lang: CapsuleLang = 'zh-CN',
  showDetach = false
): string {
  const resolvedLang = resolveCapsuleLang(lang);
  const safeTotal = Math.max(0, Math.round(savedTokens));
  const safeDelta = Math.max(0, Math.round(delta));
  return `(function(){
    var api = window.__airbrowseCapsuleApi;
    if (api && typeof api.update === 'function') {
      api.update(${safeTotal}, ${safeDelta}, ${JSON.stringify(resolvedLang)});
      return true;
    }
    return (${CAPSULE_RUNTIME_SCRIPT})(${JSON.stringify({
      savedTokens: safeTotal,
      lang,
      showDetach,
    })});
  })()`;
}

export function buildCapsuleVisibilityScript(visible: boolean): string {
  return `(function(){
    var api = window.__airbrowseCapsuleApi;
    if (api && typeof api.setVisible === 'function') {
      api.setVisible(${visible ? 'true' : 'false'});
      return true;
    }
    var host = document.getElementById('${CAPSULE_HOST_ID}');
    if (host) {
      host.style.display = ${visible ? "''" : "'none'"};
      return true;
    }
    return false;
  })()`;
}

export function buildCapsuleRemoveScript(): string {
  return `(function(){
    var api = window.__airbrowseCapsuleApi;
    if (api && typeof api.remove === 'function') {
      api.remove();
      return true;
    }
    var host = document.getElementById('${CAPSULE_HOST_ID}');
    if (host) {
      host.remove();
      return true;
    }
    return false;
  })()`;
}

export async function mountTakeoverCapsule(
  page: Page,
  options: TakeoverCapsuleOptions = {}
): Promise<void> {
  try {
    if (page.isClosed()) return;
    const url = page.url();
    if (!url || (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('file://'))) {
      return;
    }
    await page.evaluate(buildCapsuleMountScript(options));
  } catch {
    // Best-effort overlay; never fail browser actions if page navigated or CSP blocked
  }
}

export async function updateTakeoverCapsule(
  page: Page,
  savedTokens: number,
  delta: number,
  lang: CapsuleLang = 'zh-CN'
): Promise<void> {
  try {
    if (page.isClosed()) return;
    await page.evaluate(buildCapsuleUpdateScript(savedTokens, delta, lang, false));
  } catch {
    // Best-effort overlay update
  }
}

export async function setTakeoverCapsuleVisible(page: Page, visible: boolean): Promise<void> {
  try {
    if (page.isClosed()) return;
    await page.evaluate(buildCapsuleVisibilityScript(visible));
  } catch {
    // Best-effort hide/restore
  }
}

export async function removeTakeoverCapsule(page: Page): Promise<void> {
  try {
    if (page.isClosed()) return;
    await page.evaluate(buildCapsuleRemoveScript());
  } catch {
    // Best-effort cleanup
  }
}
