const DEFAULT_PORT = 19384;
const EXTENSION_VERSION = chrome.runtime.getManifest().version || '1.0.0';

let settings = {
  port: DEFAULT_PORT,
  token: '',
  lang: '',
  allowAiControl: true,
  openInBackground: true,
  blockedDomains: [],
};

let ws = null;
let connected = false;
let bridgeVersion = '';
let consoleUrl = '';
let sessionToken = '';
let reconnectTimer = null;
let heartbeatTimer = null;
let reconnectAttempt = 0;
let connectInFlight = false;
let lastDiagnostic = {
  code: 'bridge_offline',
  port: DEFAULT_PORT,
};

// Map<tabId, { tabId, title, url, attachedAt }>
const managedTabs = new Map();
// Map<tabId, number> — per-tab accumulated saved tokens (resets on detach/close)
const tabSavedTokens = new Map();
// Map<tabId, { action: 'accept' | 'dismiss', promptText?: string }>
const tabDialogPolicies = new Map();
// Map<tabId, Array<{ type, message, action, promptText? }>>
const tabDialogs = new Map();
// Map<openerTabId, { tabId, url, title, createdAt }>
const recentChildTabs = new Map();
// Map<windowId, tabId> — last active non-AI (or user-selected) tab per window
const lastUserActiveTabByWindow = new Map();
// Live AI task execution pulse / gate prompt state (AB-047 & AB-044)
let activeTaskPulse = null;

const CAPSULE_HOST_ID = '__airbrowse_takeover_capsule__';

function resolveCapsuleLang() {
  if (settings.lang === 'zh-CN' || settings.lang === 'en') return settings.lang;
  return detectBrowserDefaultLang();
}

function buildCapsuleMountExpr(savedTokens, lang) {
  const payload = JSON.stringify({
    savedTokens: Math.max(0, Math.round(Number(savedTokens) || 0)),
    lang: lang === 'en' ? 'en' : 'zh-CN',
  });
  return `(function(opts) {
    try {
      if (!document || !document.documentElement) return false;
      var HOST_ID = '${CAPSULE_HOST_ID}';
      var lang = opts.lang === 'en' ? 'en' : 'zh-CN';
      var initialTokens = Math.max(0, Math.round(Number(opts.savedTokens) || 0));
      function formatTokens(n) {
        n = Math.max(0, Math.round(Number(n) || 0));
        if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
        if (n >= 10000) return (n / 1000).toFixed(1) + 'K';
        return n.toLocaleString();
      }
      function getCopy(l) {
        return l === 'en'
          ? { status: 'AirBrowse Active', savedPrefix: 'Saved', unit: 'tokens', detach: 'Release', detachTitle: 'Stop AirBrowse from controlling this tab' }
          : { status: 'AirBrowse 已接管', savedPrefix: '本页省', unit: 'tokens', detach: '解除', detachTitle: '停止 AI 接管当前标签页' };
      }
      var existingApi = window.__airbrowseCapsuleApi;
      var existingHost = document.getElementById(HOST_ID);
      if (existingHost && existingApi && typeof existingApi.update === 'function') {
        existingApi.update(initialTokens, 0, lang);
        return true;
      }
      if (existingHost) existingHost.remove();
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
      host.setAttribute('data-airbrowse-overlay', '1');
      applyStyles(host, {
        all: 'initial',
        position: 'fixed',
        top: '12px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: '2147483647',
        pointerEvents: 'auto',
        transition: 'left 240ms cubic-bezier(0.22,1,0.36,1),right 240ms cubic-bezier(0.22,1,0.36,1),transform 240ms cubic-bezier(0.22,1,0.36,1),opacity 180ms ease'
      });
      var shadow = host.attachShadow({ mode: 'open' });
      var cssText = ':host{all:initial}.ab-pill{display:inline-flex;align-items:center;gap:9px;padding:6px 14px 6px 10px;border-radius:999px;background:rgba(15,23,42,0.88);color:#f8fafc;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(16,185,129,0.42);box-shadow:0 6px 20px rgba(2,6,23,0.28),inset 0 1px 0 rgba(255,255,255,0.08);font-family:system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;font-size:12.5px;line-height:1.3;white-space:nowrap;user-select:none}.ab-logo{width:24px;height:24px;flex-shrink:0;display:block}.ab-dot{width:6px;height:6px;border-radius:50%;background:#10b981;flex-shrink:0;box-shadow:0 0 0 0 rgba(16,185,129,0.65);animation:abPulse 2.1s infinite}@keyframes abPulse{0%{box-shadow:0 0 0 0 rgba(16,185,129,0.65)}70%{box-shadow:0 0 0 6px rgba(16,185,129,0)}100%{box-shadow:0 0 0 0 rgba(16,185,129,0)}}.ab-status{font-weight:600;letter-spacing:-0.01em;color:#f8fafc}.ab-sep{width:1px;height:13px;background:rgba(148,163,184,0.35);flex-shrink:0}.ab-tokens{display:inline-flex;align-items:baseline;gap:3px;color:#cbd5e1;font-size:12px}.ab-num{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-variant-numeric:tabular-nums;font-weight:700;color:#34d399;transition:color 220ms ease,text-shadow 220ms ease}.ab-num.is-bump{color:#a7f3d0;text-shadow:0 0 10px rgba(52,211,153,0.75)}.ab-detach{margin-left:2px;border:0;border-radius:999px;padding:3px 10px;font-family:inherit;font-size:11.5px;font-weight:600;background:rgba(255,255,255,0.10);color:#e2e8f0;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}.ab-detach:hover{background:rgba(239,68,68,0.85);color:#ffffff}';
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
        background: 'rgba(15,23,42,0.88)',
        color: '#f8fafc',
        backdropFilter: 'blur(12px)',
        webkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(16,185,129,0.42)',
        boxShadow: '0 6px 20px rgba(2,6,23,0.28),inset 0 1px 0 rgba(255,255,255,0.08)',
        fontFamily: 'system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',
        fontSize: '12.5px',
        lineHeight: '1.3',
        whiteSpace: 'nowrap',
        userSelect: 'none'
      });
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
      applyStyles(sep, { width: '1px', height: '13px', background: 'rgba(148,163,184,0.35)', flexShrink: '0', display: 'inline-block' });
      var tokWrap = document.createElement('span');
      tokWrap.className = 'ab-tokens';
      applyStyles(tokWrap, { display: 'inline-flex', alignItems: 'baseline', gap: '3px', color: '#cbd5e1', fontSize: '12px' });
      var prefixEl = document.createElement('span');
      prefixEl.textContent = copy.savedPrefix;
      var numEl = document.createElement('span');
      numEl.className = 'ab-num';
      numEl.textContent = formatTokens(initialTokens);
      applyStyles(numEl, {
        fontFamily: 'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace',
        fontVariantNumeric: 'tabular-nums',
        fontWeight: '700',
        color: '#34d399',
        transition: 'color 220ms ease,text-shadow 220ms ease'
      });
      var unitEl = document.createElement('span');
      unitEl.textContent = copy.unit;
      tokWrap.appendChild(prefixEl);
      tokWrap.appendChild(numEl);
      tokWrap.appendChild(unitEl);
      var detachBtn = document.createElement('button');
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
        background: 'rgba(255,255,255,0.10)',
        color: '#e2e8f0',
        cursor: 'pointer',
        transition: 'background-color 140ms ease,color 140ms ease'
      });
      detachBtn.addEventListener('mouseenter', function() {
        applyStyles(detachBtn, { background: 'rgba(239,68,68,0.85)', color: '#ffffff' });
      });
      detachBtn.addEventListener('mouseleave', function() {
        applyStyles(detachBtn, { background: 'rgba(255,255,255,0.10)', color: '#e2e8f0' });
      });
      detachBtn.addEventListener('click', function(ev) {
        ev.stopPropagation();
        ev.preventDefault();
        try {
          if (typeof window.__airbrowseCapsuleAction === 'function') window.__airbrowseCapsuleAction('detach');
        } catch (e) {}
      });
      pill.appendChild(logoEl);
      pill.appendChild(dot);
      pill.appendChild(statusEl);
      pill.appendChild(sep);
      pill.appendChild(tokWrap);
      pill.appendChild(detachBtn);
      var dodged = false;
      var dodgeCooldownUntil = 0;
      pill.addEventListener('mouseenter', function(ev) {
        if (ev.target === detachBtn) return;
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
        if (animFrame) { cancelAnimationFrame(animFrame); animFrame = 0; }
        if (delta > 0) {
          numEl.classList.add('is-bump');
          applyStyles(numEl, { color: '#a7f3d0', textShadow: '0 0 10px rgba(52,211,153,0.75)' });
          if (bumpTimer) clearTimeout(bumpTimer);
          bumpTimer = setTimeout(function() {
            numEl.classList.remove('is-bump');
            applyStyles(numEl, { color: '#34d399', textShadow: 'none' });
          }, 520);
        }
        if (targetVal === currentValue) { numEl.textContent = formatTokens(targetVal); return; }
        var fromVal = currentValue;
        var startTs = performance.now();
        var duration = 420;
        function tick(now) {
          var p = Math.min(1, (now - startTs) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = Math.round(fromVal + (targetVal - fromVal) * eased);
          currentValue = val;
          numEl.textContent = formatTokens(val);
          if (p < 1) { animFrame = requestAnimationFrame(tick); } else { currentValue = targetVal; numEl.textContent = formatTokens(targetVal); animFrame = 0; }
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
            detachBtn.textContent = nextCopy.detach;
            detachBtn.title = nextCopy.detachTitle;
          }
          var target = typeof nextTotal === 'number' && !isNaN(nextTotal) ? nextTotal : currentValue + Math.max(0, Math.round(Number(delta) || 0));
          animateTo(target, Math.max(0, Math.round(Number(delta) || 0)));
        },
        setVisible: function(visible) { host.style.display = visible ? '' : 'none'; },
        remove: function() { if (animFrame) cancelAnimationFrame(animFrame); if (bumpTimer) clearTimeout(bumpTimer); host.remove(); try { delete window.__airbrowseCapsuleApi; } catch (e) {} }
      };
      return true;
    } catch (e) { return false; }
  })(${payload})`;
}

async function mountCapsuleOnTab(tabId) {
  if (!managedTabs.has(tabId)) return;
  const savedTokens = tabSavedTokens.get(tabId) || 0;
  const lang = resolveCapsuleLang();
  await chrome.debugger.sendCommand({ tabId }, 'Page.enable', {}).catch(() => {});
  await chrome.debugger.sendCommand({ tabId }, 'Runtime.enable', {}).catch(() => {});
  await chrome.debugger.sendCommand({ tabId }, 'Runtime.addBinding', { name: '__airbrowseCapsuleAction' }).catch(() => {});
  await chrome.debugger.sendCommand({ tabId }, 'Runtime.evaluate', {
    expression: buildCapsuleMountExpr(savedTokens, lang),
    returnByValue: true,
  }).catch(() => {});
}

async function updateCapsuleOnTab(tabId, savedTokens, delta, lang) {
  if (!managedTabs.has(tabId)) return;
  const current = tabSavedTokens.get(tabId) || 0;
  const safeDelta = Math.max(0, Math.round(Number(delta) || 0));
  const nextTotal = typeof savedTokens === 'number' && !Number.isNaN(savedTokens)
    ? Math.max(current, Math.round(savedTokens))
    : current + safeDelta;
  tabSavedTokens.set(tabId, nextTotal);
  const effectiveLang = lang === 'en' || lang === 'zh-CN' ? lang : resolveCapsuleLang();
  const expr = `(function(){ var api = window.__airbrowseCapsuleApi; if (api && typeof api.update === 'function') { api.update(${nextTotal}, ${safeDelta}, ${JSON.stringify(effectiveLang)}); return true; } return false; })()`;
  const res = await chrome.debugger.sendCommand({ tabId }, 'Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
  }).catch(() => null);
  if (!res || !res.result || res.result.value !== true) {
    await mountCapsuleOnTab(tabId);
  }
}

async function setCapsuleVisibleOnTab(tabId, visible) {
  if (!managedTabs.has(tabId)) return;
  const expr = `(function(){ var api = window.__airbrowseCapsuleApi; if (api && typeof api.setVisible === 'function') { api.setVisible(${visible ? 'true' : 'false'}); return true; } var h = document.getElementById('${CAPSULE_HOST_ID}'); if (h) { h.style.display = ${visible ? "''" : "'none'"}; return true; } return false; })()`;
  await chrome.debugger.sendCommand({ tabId }, 'Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
  }).catch(() => {});
}

async function removeCapsuleOnTab(tabId) {
  const expr = `(function(){ var api = window.__airbrowseCapsuleApi; if (api && typeof api.remove === 'function') { api.remove(); return true; } var h = document.getElementById('${CAPSULE_HOST_ID}'); if (h) { h.remove(); return true; } return false; })()`;
  await chrome.debugger.sendCommand({ tabId }, 'Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
  }).catch(() => {});
}

function isAttachableUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('http://') || url.startsWith('https://');
}

function normalizeDomainPattern(raw) {
  if (typeof raw !== 'string') return '';
  let value = raw.trim().toLowerCase();
  if (!value) return '';
  // Strip protocol if user pasted a full URL
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
  // Strip path, query, hash
  value = value.split(/[/?#]/)[0];
  // Strip userinfo if any
  const atIdx = value.lastIndexOf('@');
  if (atIdx >= 0) value = value.slice(atIdx + 1);
  // Strip port
  value = value.replace(/:\d+$/, '');
  // Strip leading wildcard / dots and trailing dots
  value = value.replace(/^\*+\.?/, '').replace(/^\.+/, '').replace(/\.+$/, '');
  if (!value || value.length > 253) return '';
  if (value === 'localhost') return value;
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(value)) {
    return '';
  }
  return value;
}

function normalizeDomainList(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const norm = normalizeDomainPattern(item);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      out.push(norm);
    }
  }
  return out;
}

function extractHostname(url) {
  if (!isAttachableUrl(url)) return '';
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function isUrlProtected(url, blockedDomains = settings.blockedDomains) {
  const host = extractHostname(url);
  if (!host || !Array.isArray(blockedDomains) || blockedDomains.length === 0) return null;
  for (const domain of blockedDomains) {
    if (host === domain || host.endsWith(`.${domain}`)) {
      return domain;
    }
  }
  return null;
}

function getBridgeHttpBase(portOverride) {
  const targetPort = portOverride || settings.port || DEFAULT_PORT;
  return `http://127.0.0.1:${targetPort}`;
}

function getBridgeWsUrl() {
  const base = `ws://127.0.0.1:${settings.port || DEFAULT_PORT}/ws`;
  if (settings.token && settings.token.trim()) {
    return `${base}?token=${encodeURIComponent(settings.token.trim())}`;
  }
  return base;
}

function getAuthHeaders(includeToken = true) {
  const headers = { Accept: 'application/json' };
  if (includeToken) {
    const activeToken = (settings.token && settings.token.trim()) || sessionToken;
    if (activeToken) {
      headers['X-AirBrowse-Bridge-Token'] = activeToken;
    }
  }
  return headers;
}

function broadcastBridgeState() {
  try {
    chrome.runtime.sendMessage({
      type: 'bridgeStateChanged',
      connected,
      version: bridgeVersion,
      port: settings.port,
      consoleUrl,
      diagnostic: lastDiagnostic,
    }).catch(() => {});
  } catch {
    // Ignore if no extension page is listening
  }
}

function serializeManagedTabs() {
  return Array.from(managedTabs.values()).map((entry) => ({
    ...entry,
    savedTokens: tabSavedTokens.get(entry.tabId) || 0,
  }));
}

const DEFAULT_ICON_PATHS = {
  16: 'icons/icon16.png',
  32: 'icons/icon32.png',
  48: 'icons/icon48.png',
  128: 'icons/icon128.png',
};

let cachedOnlineIconData = null;

async function getOnlineIconImageData() {
  if (cachedOnlineIconData) return cachedOnlineIconData;
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') {
    return null;
  }
  try {
    const [res16, res32] = await Promise.all([
      fetch(chrome.runtime.getURL('icons/icon16.png')),
      fetch(chrome.runtime.getURL('icons/icon32.png')),
    ]);
    const [bmp16, bmp32] = await Promise.all([
      createImageBitmap(await res16.blob()),
      createImageBitmap(await res32.blob()),
    ]);

    const drawWithDot = (bmp, size) => {
      const canvas = new OffscreenCanvas(size, size);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bmp, 0, 0, size, size);
      const r = size === 16 ? 2.4 : 4.5;
      const cx = size - r - (size === 16 ? 0.6 : 1.2);
      const cy = size - r - (size === 16 ? 0.6 : 1.2);
      // Subtle white halo so the green dot stays crisp on both light and dark Chrome toolbars
      ctx.beginPath();
      ctx.arc(cx, cy, r + (size === 16 ? 0.9 : 1.5), 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();
      return ctx.getImageData(0, 0, size, size);
    };

    cachedOnlineIconData = {
      16: drawWithDot(bmp16, 16),
      32: drawWithDot(bmp32, 32),
    };
    return cachedOnlineIconData;
  } catch {
    return null;
  }
}

function updateBadge() {
  chrome.action.setBadgeText({ text: '' });
  if (!connected) {
    chrome.action.setIcon({ path: DEFAULT_ICON_PATHS }).catch(() => {});
    return;
  }
  const count = managedTabs.size;
  if (count > 0 || settings.allowAiControl) {
    getOnlineIconImageData().then((imageData) => {
      if (imageData && connected && (managedTabs.size > 0 || settings.allowAiControl)) {
        chrome.action.setIcon({ imageData }).catch(() => {});
      }
    });
  } else {
    chrome.action.setIcon({ path: DEFAULT_ICON_PATHS }).catch(() => {});
  }
  if (activeTaskPulse && (activeTaskPulse.status === 'auth_required' || activeTaskPulse.status === 'captcha_required')) {
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#d97706' });
    return;
  }
  if (activeTaskPulse && activeTaskPulse.active) {
    const badgeLabel = typeof activeTaskPulse.stepIndex === 'number' && activeTaskPulse.stepIndex > 0
      ? String(activeTaskPulse.stepIndex)
      : '●';
    chrome.action.setBadgeText({ text: badgeLabel });
    chrome.action.setBadgeBackgroundColor({ color: '#2563eb' });
    return;
  }
  if (count > 0) {
    chrome.action.setBadgeText({ text: String(count) });
    chrome.action.setBadgeBackgroundColor({ color: '#059669' });
  }
}

function sendWsMessage(payload) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return false;
  try {
    ws.send(JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function pushStateToBridge() {
  sendWsMessage({
    type: 'state_update',
    extensionVersion: EXTENSION_VERSION,
    allowAiControl: settings.allowAiControl,
    openInBackground: settings.openInBackground,
    managedTabs: serializeManagedTabs(),
    protectedDomainCount: settings.blockedDomains.length,
  });
  updateBadge();
}

async function loadSettings() {
  const stored = await chrome.storage.local.get([
    'bridgePort',
    'bridgeToken',
    'lang',
    'allowAiControl',
    'openInBackground',
    'blockedDomains',
  ]);
  const parsedPort = Number(stored.bridgePort);
  settings = {
    port: Number.isInteger(parsedPort) && parsedPort >= 1024 && parsedPort <= 65535 ? parsedPort : DEFAULT_PORT,
    token: typeof stored.bridgeToken === 'string' ? stored.bridgeToken : '',
    lang: typeof stored.lang === 'string' ? stored.lang : '',
    allowAiControl: stored.allowAiControl !== false,
    openInBackground: stored.openInBackground !== false,
    blockedDomains: normalizeDomainList(stored.blockedDomains),
  };
  return settings;
}

async function saveSettings(patch) {
  const next = { ...settings };
  if (patch.port !== undefined) {
    const p = Number(patch.port);
    if (Number.isInteger(p) && p >= 1024 && p <= 65535) next.port = p;
  }
  if (typeof patch.token === 'string') next.token = patch.token.trim();
  if (typeof patch.lang === 'string') next.lang = patch.lang;
  if (typeof patch.allowAiControl === 'boolean') next.allowAiControl = patch.allowAiControl;
  if (typeof patch.openInBackground === 'boolean') next.openInBackground = patch.openInBackground;
  if (Array.isArray(patch.blockedDomains)) {
    next.blockedDomains = normalizeDomainList(patch.blockedDomains);
  }

  settings = next;
  await chrome.storage.local.set({
    bridgePort: settings.port,
    bridgeToken: settings.token,
    lang: settings.lang,
    allowAiControl: settings.allowAiControl,
    openInBackground: settings.openInBackground,
    blockedDomains: settings.blockedDomains,
  });
  pushStateToBridge();
  return settings;
}

async function detachProtectedManagedTabs() {
  for (const [tabId, entry] of Array.from(managedTabs.entries())) {
    if (isUrlProtected(entry.url, settings.blockedDomains)) {
      await detachTab(tabId);
    }
  }
}

async function attachTab(tabId) {
  const tab = await chrome.tabs.get(tabId);
  const effectiveUrl = (tab && (tab.url || tab.pendingUrl)) || '';
  if (!tab || !isAttachableUrl(effectiveUrl)) {
    throw new Error('Only http:// and https:// tabs can be controlled by AI.');
  }
  const protectedMatch = isUrlProtected(effectiveUrl, settings.blockedDomains);
  if (protectedMatch) {
    throw new Error(`Protected domain (${protectedMatch}): AI control is blocked by your AirBrowse extension.`);
  }
  if (!managedTabs.has(tabId)) {
    await chrome.debugger.attach({ tabId }, '1.3');
    await chrome.debugger
      .sendCommand({ tabId }, 'Emulation.setFocusEmulationEnabled', { enabled: true })
      .catch(() => {});
    managedTabs.set(tabId, {
      tabId,
      title: tab.title || '',
      url: effectiveUrl,
      attachedAt: new Date().toISOString(),
    });
    if (!tabSavedTokens.has(tabId)) {
      tabSavedTokens.set(tabId, 0);
    }
    void mountCapsuleOnTab(tabId);
    pushStateToBridge();
  } else {
    void mountCapsuleOnTab(tabId);
  }
  return managedTabs.get(tabId);
}

async function detachTab(tabId) {
  tabSavedTokens.delete(tabId);
  if (managedTabs.has(tabId)) {
    await removeCapsuleOnTab(tabId);
    managedTabs.delete(tabId);
    try {
      await chrome.debugger.detach({ tabId });
    } catch {
      // Tab may already be detached or closed
    }
    pushStateToBridge();
  }
  return { tabId, detached: true };
}

function waitForTabLoad(tabId, timeoutMs = 15000) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = async () => {
      if (settled) return;
      settled = true;
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      clearTimeout(timer);
      try {
        const latest = await chrome.tabs.get(tabId);
        resolve(latest);
      } catch {
        resolve(null);
      }
    };
    const onUpdated = (updatedTabId, changeInfo) => {
      if (updatedTabId === tabId && changeInfo.status === 'complete') {
        void finish();
      }
    };
    const onRemoved = (removedTabId) => {
      if (removedTabId === tabId) {
        void finish();
      }
    };
    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);
    const timer = setTimeout(() => {
      void finish();
    }, Math.max(1000, Math.min(timeoutMs, 30000)));

    chrome.tabs.get(tabId).then((tab) => {
      if (tab && tab.status === 'complete' && tab.url && tab.url !== 'about:blank') {
        void finish();
      }
    }).catch(() => {
      void finish();
    });
  });
}

async function queryDiscoverableTabs() {
  if (!settings.allowAiControl) {
    return serializeManagedTabs().map((t) => ({ ...t, active: false, attached: true }));
  }
  const allTabs = await chrome.tabs.query({});
  const result = [];
  for (const tab of allTabs) {
    if (tab.id === undefined) continue;
    const effectiveUrl = tab.url || tab.pendingUrl || '';
    if (!isAttachableUrl(effectiveUrl)) continue;
    if (isUrlProtected(effectiveUrl, settings.blockedDomains)) continue;
    result.push({
      tabId: tab.id,
      title: tab.title || '',
      url: effectiveUrl,
      active: Boolean(tab.active),
      attached: managedTabs.has(tab.id),
    });
  }
  return result;
}

async function handleBridgeCommand(msg) {
  const { id, method, params = {} } = msg;
  try {
    let result;
    if (method === 'listTabs') {
      const availableTabs = await queryDiscoverableTabs();
      result = {
        allowAiControl: settings.allowAiControl,
        managedTabs: serializeManagedTabs(),
        availableTabs,
        protectedDomainCount: settings.blockedDomains.length,
      };
    } else if (method === 'attachTab') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      result = await attachTab(targetTabId);
    } else if (method === 'detachTab') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      result = await detachTab(targetTabId);
    } else if (method === 'openTab') {
      if (!settings.allowAiControl) {
        throw new Error('AI browser control is disabled in the AirBrowse extension.');
      }
      const url = typeof params.url === 'string' ? params.url : 'about:blank';
      if (url !== 'about:blank' && !isAttachableUrl(url)) {
        throw new Error('Blocked non-HTTP(S) URL');
      }
      const blockedMatch = url !== 'about:blank' ? isUrlProtected(url, settings.blockedDomains) : null;
      if (blockedMatch) {
        throw new Error(`Protected domain (${blockedMatch}): AI cannot open or control this site.`);
      }
      const timeoutMs = typeof params.timeoutMs === 'number' ? params.timeoutMs : 15000;
      const shouldActivate = typeof params.active === 'boolean' ? params.active : !settings.openInBackground;
      const created = await chrome.tabs.create({ url, active: shouldActivate });
      if (created.id === undefined) {
        throw new Error('Failed to create browser tab');
      }
      let latest = created;
      if (isAttachableUrl(url)) {
        const loaded = await waitForTabLoad(created.id, timeoutMs);
        if (loaded) latest = loaded;
        const redirectedUrl = latest.url || latest.pendingUrl || url;
        const redirectedMatch = isUrlProtected(redirectedUrl, settings.blockedDomains);
        if (redirectedMatch) {
          throw new Error(`Protected domain (${redirectedMatch}): AI control was blocked after redirect.`);
        }
        await attachTab(created.id);
      }
      const finalUrl = latest.url || latest.pendingUrl || url;
      const finalTitle = latest.title || '';
      if (managedTabs.has(created.id)) {
        managedTabs.set(created.id, {
          ...managedTabs.get(created.id),
          url: finalUrl,
          title: finalTitle,
        });
        pushStateToBridge();
      }
      result = { tabId: created.id, url: finalUrl, title: finalTitle };
    } else if (method === 'navigateTab') {
      const targetTabId = Number(params.tabId);
      const url = typeof params.url === 'string' ? params.url : '';
      if (!Number.isInteger(targetTabId) || !isAttachableUrl(url)) {
        throw new Error('Valid tabId and HTTP(S) url are required for navigateTab');
      }
      const blockedMatch = isUrlProtected(url, settings.blockedDomains);
      if (blockedMatch) {
        throw new Error(`Protected domain (${blockedMatch}): AI cannot navigate to this site.`);
      }
      if (!managedTabs.has(targetTabId)) {
        if (!settings.allowAiControl) {
          throw new Error('Tab is not attached and global AI control is off');
        }
        await attachTab(targetTabId);
      }
      const timeoutMs = typeof params.timeoutMs === 'number' ? params.timeoutMs : 15000;
      await chrome.tabs.update(targetTabId, { url });
      const loaded = await waitForTabLoad(targetTabId, timeoutMs);
      const finalUrl = (loaded && (loaded.url || loaded.pendingUrl)) || url;
      const finalTitle = (loaded && loaded.title) || '';
      const redirectedMatch = isUrlProtected(finalUrl, settings.blockedDomains);
      if (redirectedMatch) {
        await detachTab(targetTabId);
        throw new Error(`Protected domain (${redirectedMatch}): AI was detached after redirect.`);
      }
      if (managedTabs.has(targetTabId)) {
        managedTabs.set(targetTabId, {
          ...managedTabs.get(targetTabId),
          url: finalUrl,
          title: finalTitle,
        });
        pushStateToBridge();
      }
      result = { tabId: targetTabId, url: finalUrl, title: finalTitle };
    } else if (method === 'getTabInfo') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      const tab = await chrome.tabs.get(targetTabId);
      result = {
        tabId: targetTabId,
        url: tab.url || tab.pendingUrl || '',
        title: tab.title || '',
        status: tab.status || '',
      };
    } else if (method === 'activateTab') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      if (settings.openInBackground && params.force !== true) {
        result = { tabId: targetTabId, active: false, skippedForBackground: true };
      } else {
        const tab = await chrome.tabs.update(targetTabId, { active: true });
        if (params.focusWindow === true && tab && tab.windowId !== undefined) {
          await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
        }
        result = { tabId: targetTabId, active: true };
      }
    } else if (method === 'closeTab') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      await detachTab(targetTabId);
      await chrome.tabs.remove(targetTabId).catch(() => {});
      result = { tabId: targetTabId, closed: true };
    } else if (method === 'cdpCommand') {
      const targetTabId = Number(params.tabId);
      const cdpMethod = typeof params.method === 'string' ? params.method : '';
      if (!Number.isInteger(targetTabId) || !cdpMethod) {
        throw new Error('tabId and method are required for cdpCommand');
      }
      const existing = managedTabs.get(targetTabId);
      if (existing) {
        const protectedMatch = isUrlProtected(existing.url, settings.blockedDomains);
        if (protectedMatch) {
          await detachTab(targetTabId);
          throw new Error(`Protected domain (${protectedMatch}): AI control was detached.`);
        }
      } else {
        if (!settings.allowAiControl) {
          throw new Error('Tab is not attached and global AI control is off');
        }
        await attachTab(targetTabId);
      }
      if (cdpMethod === 'Page.captureScreenshot') {
        let prevActiveTabId = null;
        try {
          await setCapsuleVisibleOnTab(targetTabId, false);
          // When openInBackground is enabled, Emulation.setFocusEmulationEnabled already
          // allows capturing background tabs directly without activating the tab or stealing focus.
          if (!settings.openInBackground) {
            const targetTab = await chrome.tabs.get(targetTabId).catch(() => null);
            if (targetTab && !targetTab.active && targetTab.windowId !== undefined) {
              const [prevActive] = await chrome.tabs.query({ active: true, windowId: targetTab.windowId });
              if (prevActive && prevActive.id !== undefined && prevActive.id !== targetTabId) {
                prevActiveTabId = prevActive.id;
              }
              await chrome.tabs.update(targetTabId, { active: true }).catch(() => {});
              await new Promise((resolve) => setTimeout(resolve, 60));
            } else {
              await new Promise((resolve) => setTimeout(resolve, 25));
            }
          } else {
            await new Promise((resolve) => setTimeout(resolve, 25));
          }
          result = await chrome.debugger.sendCommand(
            { tabId: targetTabId },
            cdpMethod,
            params.params || {}
          );
        } finally {
          await setCapsuleVisibleOnTab(targetTabId, true);
          if (prevActiveTabId !== null) {
            await chrome.tabs.update(prevActiveTabId, { active: true }).catch(() => {});
          }
        }
      } else {
        result = await chrome.debugger.sendCommand(
          { tabId: targetTabId },
          cdpMethod,
          params.params || {}
        );
      }
    } else if (method === 'updateTabCapsule') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      await updateCapsuleOnTab(targetTabId, params.savedTokens, params.delta, params.lang);
      result = { tabId: targetTabId, savedTokens: tabSavedTokens.get(targetTabId) || 0 };
    } else if (method === 'setDialogPolicy') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      if (params.policy && typeof params.policy === 'object') {
        tabDialogPolicies.set(targetTabId, params.policy);
      } else {
        tabDialogPolicies.delete(targetTabId);
      }
      result = { ok: true };
    } else if (method === 'consumeDialogs') {
      const targetTabId = Number(params.tabId);
      if (!Number.isInteger(targetTabId)) throw new Error('Invalid tabId');
      const dialogs = tabDialogs.get(targetTabId) || [];
      tabDialogs.delete(targetTabId);
      result = { dialogs };
    } else if (method === 'consumeChildTab') {
      const openerTabId = Number(params.openerTabId);
      const child = recentChildTabs.get(openerTabId);
      recentChildTabs.delete(openerTabId);
      if (child && Date.now() - child.createdAt <= 10000) {
        result = { tabId: child.tabId, url: child.url || '', title: child.title || '' };
      } else {
        result = null;
      }
    } else if (method === 'updateTaskPulse') {
      const pulseStatus = typeof params.status === 'string' ? params.status : (params.active ? 'running' : 'idle');
      if (params.active || pulseStatus === 'auth_required' || pulseStatus === 'captcha_required') {
        const tabId = typeof params.tabId === 'number' ? params.tabId : undefined;
        const managed = tabId !== undefined ? managedTabs.get(tabId) : undefined;
        activeTaskPulse = {
          active: Boolean(params.active),
          status: pulseStatus,
          stepSummary: typeof params.stepSummary === 'string' ? params.stepSummary : '',
          stepIndex: typeof params.stepIndex === 'number' ? params.stepIndex : undefined,
          totalSteps: typeof params.totalSteps === 'number' ? params.totalSteps : undefined,
          tabId,
          title: (typeof params.title === 'string' && params.title) || (managed && managed.title) || '',
          url: (typeof params.url === 'string' && params.url) || (managed && managed.url) || '',
          updatedAt: Date.now(),
        };
      } else {
        activeTaskPulse = null;
      }
      updateBadge();
      result = { ok: true };
    } else if (method === 'setAllowAiControl') {
      await saveSettings({ allowAiControl: Boolean(params.allowAiControl) });
      result = { allowAiControl: settings.allowAiControl };
    } else {
      throw new Error(`Unsupported bridge command: ${method}`);
    }
    sendWsMessage({ type: 'response', id, ok: true, result });
  } catch (error) {
    sendWsMessage({
      type: 'response',
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

function clearTimers() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  const delayMs = Math.min(15000, 1500 * Math.pow(1.6, Math.min(reconnectAttempt, 5)));
  reconnectAttempt += 1;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    void connectBridge(false);
  }, delayMs);
}

async function probeSinglePort(port, includeToken, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // POST ensures Chromium attaches the chrome-extension:// Origin header
    const res = await fetch(`${getBridgeHttpBase(port)}/health`, {
      method: 'POST',
      headers: getAuthHeaders(includeToken),
      signal: controller.signal,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { reachable: true, status: res.status, ok: res.ok, data };
  } catch {
    return { reachable: false, status: 0, ok: false, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function diagnoseBridgeHealth(timeoutMs = 1500) {
  const port = settings.port || DEFAULT_PORT;
  const primary = await probeSinglePort(port, true, timeoutMs);

  if (primary.reachable) {
    if (primary.ok && primary.data && primary.data.ok && primary.data.service === 'airbrowse-bridge') {
      if (typeof primary.data.version === 'string') bridgeVersion = primary.data.version;
      if (typeof primary.data.consoleUrl === 'string' && primary.data.consoleUrl) {
        consoleUrl = primary.data.consoleUrl;
      }
      lastDiagnostic = {
        code: 'connected',
        port,
        version: bridgeVersion,
      };
      return { ok: true, data: primary.data, diagnostic: lastDiagnostic };
    }

    const errText = primary.data && typeof primary.data.error === 'string' ? primary.data.error : '';
    if (
      primary.status === 403 &&
      (/Invalid pairing token/i.test(errText) || Boolean(settings.token && settings.token.trim()))
    ) {
      lastDiagnostic = {
        code: 'token_mismatch',
        port,
        hasManualToken: Boolean(settings.token && settings.token.trim()),
      };
      return { ok: false, data: null, diagnostic: lastDiagnostic };
    }

    lastDiagnostic = {
      code: 'port_conflict',
      port,
      httpStatus: primary.status,
    };
    return { ok: false, data: null, diagnostic: lastDiagnostic };
  }

  // Primary port unreachable; if user configured a custom port, check if AirBrowse is running on default 19384
  if (port !== DEFAULT_PORT) {
    const fallback = await probeSinglePort(DEFAULT_PORT, false, Math.min(timeoutMs, 1000));
    if (
      fallback.reachable &&
      fallback.ok &&
      fallback.data &&
      fallback.data.ok &&
      fallback.data.service === 'airbrowse-bridge'
    ) {
      lastDiagnostic = {
        code: 'wrong_port_found_default',
        port,
        suggestedPort: DEFAULT_PORT,
        version: typeof fallback.data.version === 'string' ? fallback.data.version : '',
      };
      return { ok: false, data: null, diagnostic: lastDiagnostic };
    }
  }

  lastDiagnostic = {
    code: 'bridge_offline',
    port,
  };
  return { ok: false, data: null, diagnostic: lastDiagnostic };
}

async function checkBridgeHealthOnce(timeoutMs = 1500) {
  const result = await diagnoseBridgeHealth(timeoutMs);
  return result.ok ? result.data : null;
}

function openWebSocket() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
    return;
  }
  clearTimers();
  try {
    const socket = new WebSocket(getBridgeWsUrl());
    ws = socket;

    socket.addEventListener('open', () => {
      if (ws !== socket) return;
      connected = true;
      reconnectAttempt = 0;
      lastDiagnostic = {
        code: 'connected',
        port: settings.port,
        version: bridgeVersion,
      };
      sendWsMessage({
        type: 'hello',
        extensionVersion: EXTENSION_VERSION,
        allowAiControl: settings.allowAiControl,
        managedTabs: serializeManagedTabs(),
        protectedDomainCount: settings.blockedDomains.length,
      });
      updateBadge();
      heartbeatTimer = setInterval(() => {
        sendWsMessage({ type: 'heartbeat', ts: Date.now() });
      }, 20000);
    });

    socket.addEventListener('message', (event) => {
      if (ws !== socket) return;
      let msg;
      try {
        msg = JSON.parse(String(event.data || ''));
      } catch {
        return;
      }
      if (msg.type === 'welcome' || msg.type === 'heartbeat_ack') {
        if (typeof msg.version === 'string') bridgeVersion = msg.version;
        if (typeof msg.consoleUrl === 'string' && msg.consoleUrl) consoleUrl = msg.consoleUrl;
        if (typeof msg.bridgeToken === 'string' && msg.bridgeToken) sessionToken = msg.bridgeToken;
        if (msg.type === 'welcome') broadcastBridgeState();
      } else if (msg.type === 'request') {
        void handleBridgeCommand(msg);
      }
    });

    socket.addEventListener('close', () => {
      if (ws !== socket) return;
      ws = null;
      connected = false;
      clearTimers();
      updateBadge();
      scheduleReconnect();
    });

    socket.addEventListener('error', () => {
      if (ws !== socket) return;
      connected = false;
      updateBadge();
    });
  } catch {
    connected = false;
    updateBadge();
    scheduleReconnect();
  }
}

async function connectBridge(forceReset = false) {
  if (forceReset && ws) {
    try {
      ws.close();
    } catch {
      // Ignore close error
    }
    ws = null;
    connected = false;
  }
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
    return { ok: true, port: settings.port, version: bridgeVersion, consoleUrl };
  }
  if (connectInFlight && !forceReset) {
    return null;
  }

  clearTimers();
  connectInFlight = true;
  try {
    // Pre-check /health via fetch() before instantiating WebSocket so Chromium
    // does not emit net::ERR_CONNECTION_REFUSED console errors when bridge is offline.
    const health = await checkBridgeHealthOnce();
    if (!health) {
      connected = false;
      updateBadge();
      scheduleReconnect();
      return null;
    }
    openWebSocket();
    return health;
  } finally {
    connectInFlight = false;
  }
}

async function probeBridgeHealth() {
  const diag = await diagnoseBridgeHealth();
  if (diag.ok && diag.data) {
    if (!connected) openWebSocket();
    return { ok: true, ...diag.data, diagnostic: diag.diagnostic };
  }
  if (connected && ws && ws.readyState === WebSocket.OPEN) {
    return {
      ok: true,
      service: 'airbrowse-bridge',
      version: bridgeVersion || EXTENSION_VERSION,
      port: settings.port,
      connected: true,
      consoleUrl,
      diagnostic: { code: 'connected', port: settings.port, version: bridgeVersion },
    };
  }
  return { ok: false, port: settings.port, diagnostic: diag.diagnostic };
}

async function fetchTodayStats() {
  try {
    const res = await fetch(`${getBridgeHttpBase()}/stats/today`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && typeof data.consoleUrl === 'string' && data.consoleUrl) {
      consoleUrl = data.consoleUrl;
    }
    return data;
  } catch {
    return null;
  }
}

async function openLocalConsole(tab) {
  if (!consoleUrl) {
    await probeBridgeHealth();
  }
  if (consoleUrl) {
    let targetUrl = consoleUrl;
    if (typeof tab === 'string' && tab.trim()) {
      try {
        const parsed = new URL(consoleUrl);
        parsed.searchParams.set('tab', tab.trim());
        targetUrl = parsed.toString();
      } catch {
        const sep = consoleUrl.includes('?') ? '&' : '?';
        targetUrl = `${consoleUrl}${sep}tab=${encodeURIComponent(tab.trim())}`;
      }
    }
    await chrome.tabs.create({ url: targetUrl });
    return { ok: true, url: targetUrl };
  }
  return { ok: false };
}

// Handle one-click detach from the injected Shadow DOM takeover capsule & native JS dialogs via CDP
chrome.debugger.onEvent.addListener((source, method, params) => {
  if (source.tabId === undefined) return;
  if (
    method === 'Runtime.bindingCalled' &&
    params &&
    params.name === '__airbrowseCapsuleAction' &&
    params.payload === 'detach'
  ) {
    void detachTab(source.tabId);
    return;
  }
  if (method === 'Page.javascriptDialogOpening' && params) {
    const tabId = source.tabId;
    const policy = tabDialogPolicies.get(tabId);
    tabDialogPolicies.delete(tabId);
    const accept = policy ? policy.action === 'accept' : true;
    const dialogType = String(params.type || 'alert');
    const message = String(params.message || '').replace(/\s+/g, ' ').trim().slice(0, 240);
    const promptText = dialogType === 'prompt'
      ? (policy && typeof policy.promptText === 'string' ? policy.promptText : String(params.defaultPrompt || ''))
      : undefined;
    const list = tabDialogs.get(tabId) || [];
    list.push({
      type: dialogType,
      message,
      action: accept ? 'accepted' : 'dismissed',
      ...(promptText !== undefined ? { promptText } : {}),
    });
    if (list.length > 20) list.shift();
    tabDialogs.set(tabId, list);
    void chrome.debugger.sendCommand({ tabId }, 'Page.handleJavaScriptDialog', {
      accept,
      ...(promptText !== undefined ? { promptText } : {}),
    }).catch(() => {});
  }
});

chrome.tabs.onActivated.addListener((activeInfo) => {
  if (activeInfo && typeof activeInfo.windowId === 'number' && typeof activeInfo.tabId === 'number') {
    if (!managedTabs.has(activeInfo.tabId)) {
      lastUserActiveTabByWindow.set(activeInfo.windowId, activeInfo.tabId);
    }
  }
});

// Track child tabs opened by AI-managed tabs for AB-031 automatic follow-through
chrome.tabs.onCreated.addListener((tab) => {
  if (tab && typeof tab.id === 'number' && typeof tab.openerTabId === 'number' && managedTabs.has(tab.openerTabId)) {
    recentChildTabs.set(tab.openerTabId, {
      tabId: tab.id,
      url: tab.pendingUrl || tab.url || '',
      title: tab.title || '',
      createdAt: Date.now(),
    });
    if (settings.openInBackground && tab.active && typeof tab.windowId === 'number') {
      const prevUserTabId = lastUserActiveTabByWindow.get(tab.windowId);
      if (typeof prevUserTabId === 'number' && prevUserTabId !== tab.id) {
        void chrome.tabs.update(prevUserTabId, { active: true }).catch(() => {});
      }
    }
  }
});

// Keep managedTabs synchronized with browser lifecycle
chrome.debugger.onDetach.addListener((source) => {
  if (source.tabId !== undefined) {
    tabSavedTokens.delete(source.tabId);
    tabDialogPolicies.delete(source.tabId);
    tabDialogs.delete(source.tabId);
    recentChildTabs.delete(source.tabId);
    if (managedTabs.has(source.tabId)) {
      managedTabs.delete(source.tabId);
      pushStateToBridge();
    }
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  tabSavedTokens.delete(tabId);
  tabDialogPolicies.delete(tabId);
  tabDialogs.delete(tabId);
  recentChildTabs.delete(tabId);
  if (managedTabs.has(tabId)) {
    managedTabs.delete(tabId);
    pushStateToBridge();
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!managedTabs.has(tabId)) return;
  const nextUrl = (tab && (tab.url || tab.pendingUrl)) || changeInfo.url || '';
  if (nextUrl && isUrlProtected(nextUrl, settings.blockedDomains)) {
    void detachTab(tabId);
    return;
  }
  if (changeInfo.title || changeInfo.url) {
    const entry = managedTabs.get(tabId);
    managedTabs.set(tabId, {
      ...entry,
      title: tab.title || entry.title,
      url: nextUrl || entry.url,
    });
    pushStateToBridge();
  }
  if (changeInfo.status === 'complete') {
    void mountCapsuleOnTab(tabId);
  }
});

function detectBrowserDefaultLang() {
  let raw = '';
  try {
    if (chrome.i18n && typeof chrome.i18n.getUILanguage === 'function') {
      raw = chrome.i18n.getUILanguage() || '';
    }
  } catch {
    // Ignore and fall back
  }
  if (!raw && typeof navigator !== 'undefined') {
    raw = navigator.language || (Array.isArray(navigator.languages) && navigator.languages[0]) || '';
  }
  return String(raw || 'en').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
}

// Only auto-open onboarding.html on fresh install (not on updates)
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    void (async () => {
      await loadSettings();
      if (!settings.lang) {
        await saveSettings({ lang: detectBrowserDefaultLang() });
      }
      await chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
    })();
  }
});

// Handle messages from popup.js & onboarding.js
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    await loadSettings();
    const action = msg && msg.action;

    if (action === 'getState') {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const activeTabId = activeTab && activeTab.id !== undefined ? activeTab.id : null;
      const activeUrl = (activeTab && activeTab.url) || '';
      const activeTabAttachable = Boolean(activeTab && isAttachableUrl(activeUrl));
      const activeTabManaged = activeTabId !== null && managedTabs.has(activeTabId);
      const activeHost = extractHostname(activeUrl);
      const activeProtectedDomain = isUrlProtected(activeUrl, settings.blockedDomains);
      sendResponse({
        connected,
        extensionVersion: EXTENSION_VERSION,
        bridgeVersion,
        consoleUrl,
        settings,
        blockedDomains: settings.blockedDomains,
        diagnostic: connected
          ? { code: 'connected', port: settings.port, version: bridgeVersion }
          : lastDiagnostic,
        taskPulse:
          activeTaskPulse && (!activeTaskPulse.active || Date.now() - activeTaskPulse.updatedAt <= 120000)
            ? activeTaskPulse
            : null,
        managedTabs: serializeManagedTabs(),
        activeTab: activeTab
          ? {
              tabId: activeTabId,
              title: activeTab.title || '',
              url: activeUrl,
              host: activeHost,
              protectedDomain: activeProtectedDomain,
              attachable: activeTabAttachable,
              managed: activeTabManaged,
            }
          : null,
      });
      return;
    }

    if (action === 'probeBridge') {
      const health = await probeBridgeHealth();
      sendResponse(health);
      return;
    }

    if (action === 'fetchTodayStats') {
      const stats = await fetchTodayStats();
      sendResponse({ ok: Boolean(stats), stats });
      return;
    }

    if (action === 'setSettings') {
      const updated = await saveSettings(msg.patch || {});
      if (msg.reconnect !== false) {
        reconnectAttempt = 0;
        connectBridge(true);
      }
      sendResponse({ ok: true, settings: updated });
      return;
    }

    if (action === 'clearTokenAndReconnect') {
      sessionToken = '';
      await saveSettings({ token: '' });
      reconnectAttempt = 0;
      const health = await connectBridge(true);
      sendResponse({
        ok: Boolean(health),
        connected: Boolean(connected || health),
        diagnostic: lastDiagnostic,
      });
      return;
    }

    if (action === 'switchToDefaultPortAndReconnect') {
      await saveSettings({ port: DEFAULT_PORT });
      reconnectAttempt = 0;
      const health = await connectBridge(true);
      sendResponse({
        ok: Boolean(health),
        connected: Boolean(connected || health),
        diagnostic: lastDiagnostic,
      });
      return;
    }

    if (action === 'addBlockedDomain') {
      const norm = normalizeDomainPattern(msg.domain);
      if (!norm) {
        sendResponse({ ok: false, error: 'Invalid domain' });
        return;
      }
      const nextList = normalizeDomainList([...settings.blockedDomains, norm]);
      await saveSettings({ blockedDomains: nextList });
      await detachProtectedManagedTabs();
      sendResponse({ ok: true, domain: norm, blockedDomains: settings.blockedDomains });
      return;
    }

    if (action === 'removeBlockedDomain') {
      const target = normalizeDomainPattern(msg.domain);
      const nextList = settings.blockedDomains.filter((d) => d !== target);
      await saveSettings({ blockedDomains: nextList });
      sendResponse({ ok: true, blockedDomains: settings.blockedDomains });
      return;
    }

    if (action === 'bulkAddBlockedDomains') {
      const incoming = Array.isArray(msg.domains) ? msg.domains : [];
      const prevSet = new Set(settings.blockedDomains);
      const nextList = normalizeDomainList([...settings.blockedDomains, ...incoming]);
      const addedCount = nextList.filter((d) => !prevSet.has(d)).length;
      await saveSettings({ blockedDomains: nextList });
      await detachProtectedManagedTabs();
      sendResponse({ ok: true, addedCount, blockedDomains: settings.blockedDomains });
      return;
    }

    if (action === 'bulkRemoveBlockedDomains') {
      const targets = new Set(normalizeDomainList(Array.isArray(msg.domains) ? msg.domains : []));
      const before = settings.blockedDomains.length;
      const nextList = settings.blockedDomains.filter((d) => !targets.has(d));
      await saveSettings({ blockedDomains: nextList });
      sendResponse({ ok: true, removedCount: before - nextList.length, blockedDomains: settings.blockedDomains });
      return;
    }

    if (action === 'toggleCurrentDomainProtection') {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const activeUrl = (activeTab && activeTab.url) || '';
      const host = extractHostname(activeUrl);
      if (!host) {
        sendResponse({ ok: false, error: 'Current page has no protectable domain' });
        return;
      }
      const matched = isUrlProtected(activeUrl, settings.blockedDomains);
      if (matched) {
        const nextList = settings.blockedDomains.filter(
          (d) => d !== matched && d !== host
        );
        await saveSettings({ blockedDomains: nextList });
        sendResponse({
          ok: true,
          host,
          protected: false,
          blockedDomains: settings.blockedDomains,
        });
      } else {
        const nextList = normalizeDomainList([...settings.blockedDomains, host]);
        await saveSettings({ blockedDomains: nextList });
        await detachProtectedManagedTabs();
        sendResponse({
          ok: true,
          host,
          protected: true,
          blockedDomains: settings.blockedDomains,
        });
      }
      return;
    }

    if (action === 'setAllowAiControl') {
      const enabled = Boolean(msg.allowAiControl);
      const updated = await saveSettings({ allowAiControl: enabled });
      if (!enabled) {
        for (const tabId of Array.from(managedTabs.keys())) {
          await detachTab(tabId);
        }
      }
      sendResponse({ ok: true, settings: updated });
      return;
    }

    if (action === 'toggleCurrentTab') {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!activeTab || activeTab.id === undefined) {
        sendResponse({ ok: false, error: 'No active tab' });
        return;
      }
      if (managedTabs.has(activeTab.id)) {
        await detachTab(activeTab.id);
        sendResponse({ ok: true, managed: false, tabId: activeTab.id, managedTabs: serializeManagedTabs() });
      } else {
        await attachTab(activeTab.id);
        sendResponse({
          ok: true,
          managed: true,
          tabId: activeTab.id,
          title: activeTab.title || '',
          url: activeTab.url || '',
          managedTabs: serializeManagedTabs(),
        });
      }
      return;
    }

    if (action === 'reconnect') {
      reconnectAttempt = 0;
      const health = await connectBridge(true);
      sendResponse({
        ok: Boolean(health),
        connected: Boolean(connected || health),
        diagnostic: lastDiagnostic,
        health: health ? { ok: true, ...health } : { ok: false, port: settings.port },
      });
      return;
    }

    if (action === 'openConsole') {
      const res = await openLocalConsole(msg && msg.tab);
      sendResponse(res);
      return;
    }

    if (action === 'openOnboarding') {
      await chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
      sendResponse({ ok: true });
      return;
    }

    if (action === 'detachTab') {
      const targetTabId = Number(msg.tabId);
      if (!Number.isInteger(targetTabId)) {
        sendResponse({ ok: false, error: 'Invalid tabId' });
        return;
      }
      await detachTab(targetTabId);
      sendResponse({ ok: true, tabId: targetTabId, managedTabs: serializeManagedTabs() });
      return;
    }

    if (action === 'detachAllTabs') {
      for (const tabId of Array.from(managedTabs.keys())) {
        await detachTab(tabId);
      }
      sendResponse({ ok: true, managedTabs: serializeManagedTabs() });
      return;
    }

    if (action === 'openOptions') {
      const rawSection = typeof msg.section === 'string' ? msg.section.replace(/[^a-z-]/gi, '') : '';
      const baseUrl = chrome.runtime.getURL('options.html');
      const targetUrl = rawSection ? `${baseUrl}#${rawSection}` : baseUrl;
      const existingTabs = await chrome.tabs.query({ url: `${baseUrl}*` });
      if (existingTabs && existingTabs.length > 0 && existingTabs[0].id !== undefined) {
        const tab = existingTabs[0];
        await chrome.tabs.update(tab.id, { url: targetUrl, active: true });
        if (tab.windowId !== undefined) {
          await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
        }
      } else {
        await chrome.tabs.create({ url: targetUrl });
      }
      sendResponse({ ok: true, url: targetUrl });
      return;
    }

    if (action === 'emergencyStopTask') {
      sendWsMessage({
        type: 'user_interrupted',
        reason: 'User paused AI execution from Companion Extension popup',
        ts: Date.now(),
      });
      activeTaskPulse = null;
      updateBadge();
      sendResponse({ ok: true });
      return;
    }

    if (action === 'dismissTaskPulse') {
      activeTaskPulse = null;
      updateBadge();
      sendResponse({ ok: true });
      return;
    }

    sendResponse({ ok: false, error: 'Unknown action' });
  })().catch((err) => {
    sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
  });
  return true;
});

loadSettings().then(() => connectBridge(false));
