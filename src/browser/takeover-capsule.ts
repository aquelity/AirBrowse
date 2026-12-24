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

    var host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute(HOST_ATTR, '1');
    host.style.cssText = [
      'all: initial',
      'position: fixed',
      'top: 12px',
      'left: 50%',
      'transform: translateX(-50%)',
      'z-index: 2147483647',
      'pointer-events: auto',
      'transition: left 240ms cubic-bezier(0.22,1,0.36,1), right 240ms cubic-bezier(0.22,1,0.36,1), transform 240ms cubic-bezier(0.22,1,0.36,1), opacity 180ms ease'
    ].join(';');

    var shadow = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = [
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

    var copy = getCopy(lang);
    var pill = document.createElement('div');
    pill.className = 'ab-pill';

    // Inline official AirBrowse brand mark SVG (assets/logo.svg, zero network requests)
    var logoWrap = document.createElement('span');
    logoWrap.innerHTML = '<svg class="ab-logo" viewBox="52 52 408 408" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      + '<defs>'
      + '<path id="ab-pane" d="M 64.5 356.4 L 122.5 189.6 Q 131 165 154.8 154.6 L 357.2 66.4 Q 381 56 372.5 80.6 L 314.5 247.4 Q 306 272 282.2 282.4 L 79.8 370.6 Q 56 381 64.5 356.4 Z"/>'
      + '<clipPath id="ab-clip-back"><use href="#ab-pane"/></clipPath>'
      + '<clipPath id="ab-clip-front"><use href="#ab-pane" transform="translate(75 75)"/></clipPath>'
      + '<linearGradient id="ab-back-fill" x1="60" y1="380" x2="380" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#1E293B"/><stop offset="52%" stop-color="#334155"/><stop offset="100%" stop-color="#475569"/></linearGradient>'
      + '<linearGradient id="ab-back-edge" x1="130" y1="165" x2="310" y2="275" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#CBD5E1" stop-opacity="0.65"/><stop offset="50%" stop-color="#94A3B8" stop-opacity="0.3"/><stop offset="100%" stop-color="#1E293B" stop-opacity="0.6"/></linearGradient>'
      + '<linearGradient id="ab-front-fill" x1="131" y1="456" x2="456" y2="131" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#059669" stop-opacity="0.94"/><stop offset="50%" stop-color="#10B981" stop-opacity="0.90"/><stop offset="100%" stop-color="#14D4A0" stop-opacity="0.92"/></linearGradient>'
      + '<radialGradient id="ab-overlap-glow" cx="250" cy="252" r="165" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#7AF7E8" stop-opacity="0.88"/><stop offset="36%" stop-color="#38BDF8" stop-opacity="0.56"/><stop offset="76%" stop-color="#14B8A6" stop-opacity="0.20"/><stop offset="100%" stop-color="#059669" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="ab-front-sheen" x1="195" y1="225" x2="390" y2="355" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/><stop offset="40%" stop-color="#FFFFFF" stop-opacity="0.04"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="ab-front-edge" x1="206" y1="240" x2="381" y2="347" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#CCFBF1" stop-opacity="0.82"/><stop offset="52%" stop-color="#34D399" stop-opacity="0.45"/><stop offset="100%" stop-color="#047857" stop-opacity="0.48"/></linearGradient>'
      + '</defs>'
      + '<use href="#ab-pane" fill="url(#ab-back-fill)" stroke="url(#ab-back-edge)" stroke-width="6"/>'
      + '<use href="#ab-pane" transform="translate(75 75)" fill="url(#ab-front-fill)"/>'
      + '<g clip-path="url(#ab-clip-front)"><g clip-path="url(#ab-clip-back)"><rect x="120" y="120" width="275" height="275" fill="url(#ab-overlap-glow)"/></g><use href="#ab-pane" fill="none" stroke="#E0F2FE" stroke-opacity="0.35" stroke-width="6"/></g>'
      + '<use href="#ab-pane" transform="translate(75 75)" fill="url(#ab-front-sheen)" stroke="url(#ab-front-edge)" stroke-width="6"/>'
      + '</svg>';

    var dot = document.createElement('span');
    dot.className = 'ab-dot';

    var statusEl = document.createElement('span');
    statusEl.className = 'ab-status';
    statusEl.textContent = copy.status;

    var sep = document.createElement('span');
    sep.className = 'ab-sep';

    var tokWrap = document.createElement('span');
    tokWrap.className = 'ab-tokens';
    var prefixEl = document.createElement('span');
    prefixEl.textContent = copy.savedPrefix;
    var numEl = document.createElement('span');
    numEl.className = 'ab-num';
    numEl.textContent = formatTokens(initialTokens);
    var unitEl = document.createElement('span');
    unitEl.textContent = copy.unit;
    tokWrap.appendChild(prefixEl);
    tokWrap.appendChild(numEl);
    tokWrap.appendChild(unitEl);

    pill.appendChild(logoWrap.firstChild);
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

    shadow.appendChild(style);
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
        if (bumpTimer) clearTimeout(bumpTimer);
        bumpTimer = setTimeout(function() {
          numEl.classList.remove('is-bump');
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
