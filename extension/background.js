const DEFAULT_PORT = 19384;
const EXTENSION_VERSION = chrome.runtime.getManifest().version || '0.5.0';

let settings = {
  port: DEFAULT_PORT,
  token: '',
  lang: '',
  allowAiControl: true,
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

// Map<tabId, { tabId, title, url, attachedAt }>
const managedTabs = new Map();

function isAttachableUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('http://') || url.startsWith('https://');
}

function getBridgeHttpBase() {
  return `http://127.0.0.1:${settings.port || DEFAULT_PORT}`;
}

function getBridgeWsUrl() {
  const base = `ws://127.0.0.1:${settings.port || DEFAULT_PORT}/ws`;
  if (settings.token && settings.token.trim()) {
    return `${base}?token=${encodeURIComponent(settings.token.trim())}`;
  }
  return base;
}

function getAuthHeaders() {
  const headers = { Accept: 'application/json' };
  const activeToken = (settings.token && settings.token.trim()) || sessionToken;
  if (activeToken) {
    headers['X-AirBrowse-Bridge-Token'] = activeToken;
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
    managedTabs: serializeManagedTabs(),
  });
  updateBadge();
}

async function loadSettings() {
  const stored = await chrome.storage.local.get([
    'bridgePort',
    'bridgeToken',
    'lang',
    'allowAiControl',
  ]);
  const parsedPort = Number(stored.bridgePort);
  settings = {
    port: Number.isInteger(parsedPort) && parsedPort >= 1024 && parsedPort <= 65535 ? parsedPort : DEFAULT_PORT,
    token: typeof stored.bridgeToken === 'string' ? stored.bridgeToken : '',
    lang: typeof stored.lang === 'string' ? stored.lang : '',
    allowAiControl: stored.allowAiControl !== false,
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

  settings = next;
  await chrome.storage.local.set({
    bridgePort: settings.port,
    bridgeToken: settings.token,
    lang: settings.lang,
    allowAiControl: settings.allowAiControl,
  });
  pushStateToBridge();
  return settings;
}

async function attachTab(tabId) {
  const tab = await chrome.tabs.get(tabId);
  const effectiveUrl = (tab && (tab.url || tab.pendingUrl)) || '';
  if (!tab || !isAttachableUrl(effectiveUrl)) {
    throw new Error('Only http:// and https:// tabs can be controlled by AI.');
  }
  if (!managedTabs.has(tabId)) {
    await chrome.debugger.attach({ tabId }, '1.3');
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

async function handleBridgeCommand(msg) {
  const { id, method, params = {} } = msg;
  try {
    let result;
    if (method === 'listTabs') {
      result = { allowAiControl: settings.allowAiControl, managedTabs: serializeManagedTabs() };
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
      const timeoutMs = typeof params.timeoutMs === 'number' ? params.timeoutMs : 15000;
      const created = await chrome.tabs.create({ url, active: params.active !== false });
      if (created.id === undefined) {
        throw new Error('Failed to create browser tab');
      }
      let latest = created;
      if (isAttachableUrl(url)) {
        const loaded = await waitForTabLoad(created.id, timeoutMs);
        if (loaded) latest = loaded;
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
      if (tab && tab.windowId !== undefined) {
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
      if (!managedTabs.has(targetTabId)) {
        if (!settings.allowAiControl) {
          throw new Error('Tab is not attached and global AI control is off');
        }
        await attachTab(targetTabId);
      }
      result = await chrome.debugger.sendCommand(
        { tabId: targetTabId },
        cdpMethod,
        params.params || {}
      );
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

async function checkBridgeHealthOnce(timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // POST ensures Chromium attaches the chrome-extension:// Origin header
    const res = await fetch(`${getBridgeHttpBase()}/health`, {
      method: 'POST',
      headers: getAuthHeaders(),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.ok) {
      if (typeof data.version === 'string') bridgeVersion = data.version;
      if (typeof data.consoleUrl === 'string' && data.consoleUrl) consoleUrl = data.consoleUrl;
      return data;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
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
      sendWsMessage({
        type: 'hello',
        extensionVersion: EXTENSION_VERSION,
        allowAiControl: settings.allowAiControl,
        managedTabs: serializeManagedTabs(),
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
  const data = await checkBridgeHealthOnce();
  if (data) {
    if (!connected) openWebSocket();
    return { ok: true, ...data };
  }
  if (connected && ws && ws.readyState === WebSocket.OPEN) {
    return {
      ok: true,
      service: 'airbrowse-bridge',
      version: bridgeVersion || EXTENSION_VERSION,
      port: settings.port,
      connected: true,
      consoleUrl,
    };
  }
  return { ok: false, port: settings.port };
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

async function openLocalConsole() {
  if (!consoleUrl) {
    await probeBridgeHealth();
  }
  if (consoleUrl) {
    await chrome.tabs.create({ url: consoleUrl });
    return { ok: true, url: consoleUrl };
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
  if (changeInfo.title || changeInfo.url) {
    const entry = managedTabs.get(tabId);
    managedTabs.set(tabId, {
      ...entry,
      title: tab.title || entry.title,
      url: tab.url || entry.url,
    });
    pushStateToBridge();
  }
});

// Only auto-open onboarding.html on fresh install (not on updates)
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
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
      const activeTabAttachable = Boolean(activeTab && isAttachableUrl(activeTab.url));
      const activeTabManaged = activeTabId !== null && managedTabs.has(activeTabId);
      sendResponse({
        connected,
        bridgeVersion,
        consoleUrl,
        settings,
        managedTabs: serializeManagedTabs(),
        activeTab: activeTab
          ? {
              tabId: activeTabId,
              title: activeTab.title || '',
              url: activeTab.url || '',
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
        health: health ? { ok: true, ...health } : { ok: false, port: settings.port },
      });
      return;
    }

    if (action === 'openConsole') {
      const res = await openLocalConsole();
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
