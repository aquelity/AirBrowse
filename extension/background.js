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
  return Array.from(managedTabs.values());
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
    pushStateToBridge();
  }
  return managedTabs.get(tabId);
}

async function detachTab(tabId) {
  if (managedTabs.has(tabId)) {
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
      const tab = await chrome.tabs.update(targetTabId, { active: true });
      if (params.focusWindow === true && tab && tab.windowId !== undefined) {
        await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
      }
      result = { tabId: targetTabId, active: true };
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
          const targetTab = await chrome.tabs.get(targetTabId).catch(() => null);
          if (targetTab && !targetTab.active && targetTab.windowId !== undefined) {
            const [prevActive] = await chrome.tabs.query({ active: true, windowId: targetTab.windowId });
            if (prevActive && prevActive.id !== undefined && prevActive.id !== targetTabId) {
              prevActiveTabId = prevActive.id;
            }
            await chrome.tabs.update(targetTabId, { active: true }).catch(() => {});
            await new Promise((resolve) => setTimeout(resolve, 60));
          }
          result = await chrome.debugger.sendCommand(
            { tabId: targetTabId },
            cdpMethod,
            params.params || {}
          );
        } finally {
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

// Keep managedTabs synchronized with browser lifecycle
chrome.debugger.onDetach.addListener((source) => {
  if (source.tabId !== undefined && managedTabs.has(source.tabId)) {
    managedTabs.delete(source.tabId);
    pushStateToBridge();
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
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
        bridgeVersion,
        consoleUrl,
        settings,
        blockedDomains: settings.blockedDomains,
        diagnostic: connected
          ? { code: 'connected', port: settings.port, version: bridgeVersion }
          : lastDiagnostic,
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
        sendResponse({ ok: true, managed: false, managedTabs: serializeManagedTabs() });
      } else {
        await attachTab(activeTab.id);
        sendResponse({ ok: true, managed: true, managedTabs: serializeManagedTabs() });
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

    sendResponse({ ok: false, error: 'Unknown action' });
  })().catch((err) => {
    sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
  });
  return true;
});

loadSettings().then(() => connectBridge(false));
