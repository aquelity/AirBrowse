(function () {
  const I18N = window.AirBrowseI18n;
  const PRESET_GROUPS = {
    finance: ['alipay.com', 'paypal.com', 'chase.com', 'cmbchina.com', 'icbc.com.cn'],
    mail: ['mail.google.com', 'outlook.live.com', 'mail.qq.com', 'mail.163.com'],
    vault: ['1password.com', 'bitwarden.com', 'lastpass.com'],
    cloud: ['console.aws.amazon.com', 'dash.cloudflare.com', 'console.cloud.google.com', 'portal.azure.com'],
  };

  let currentLang = I18N.detectDefaultLang();
  let currentTheme = 'light';
  let activePanel = 'domains';
  let currentState = null;
  let searchQuery = '';
  const selectedDomains = new Set();

  function sendMsg(payload) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(payload, (res) => {
        resolve(res || {});
      });
    });
  }

  function showToast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = msg;
    stack.appendChild(item);
    setTimeout(() => item.remove(), 2800);
  }

  function getExtVersion() {
    let ver = (currentState && currentState.extensionVersion) || '';
    if (!ver) {
      try {
        ver = (chrome.runtime.getManifest && chrome.runtime.getManifest().version) || '1.6.0';
      } catch {
        ver = '1.6.0';
      }
    }
    return String(ver).replace(/^v/i, '');
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem('airbrowse_ext_theme');
      if (saved === 'dark' || saved === 'light') {
        currentTheme = saved;
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        currentTheme = 'dark';
      }
    } catch {
      currentTheme = 'light';
    }
    document.documentElement.setAttribute('data-theme', currentTheme);
  }

  function resolvePanelFromHash() {
    const hash = String(window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (hash === 'domains' || hash === 'tabs' || hash === 'connection') {
      return hash;
    }
    return 'domains';
  }

  function switchPanel(panel, updateHash) {
    activePanel = panel;
    ['domains', 'tabs', 'connection'].forEach((name) => {
      const el = document.getElementById('panel-' + name);
      if (el) el.classList.toggle('hidden', name !== panel);
    });
    document.querySelectorAll('.side-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.panel === panel);
    });
    if (updateHash !== false && window.location.hash !== '#' + panel) {
      try {
        window.history.replaceState(null, '', '#' + panel);
      } catch {
        window.location.hash = panel;
      }
    }
  }

  function applyStaticLabels() {
    const L = I18N.getDict(currentLang);
    const ver = getExtVersion();
    document.documentElement.lang = currentLang;
    document.title = `${L.appName} — ${L.optSub}`;

    document.getElementById('lbl-brand-name').textContent = L.appName;
    document.getElementById('lbl-ext-ver').textContent = 'v' + ver;
    document.getElementById('lbl-brand-sub').textContent = L.optSub;
    document.getElementById('btn-theme').textContent = currentTheme === 'dark' ? L.optThemeLight : L.optThemeDark;
    document.getElementById('btn-lang').textContent = L.optLangSwitch;

    document.getElementById('fd-lbl-bridge').textContent = L.optFdBridgeLabel;
    document.getElementById('fd-lbl-protect').textContent = L.optFdProtectLabel;
    document.getElementById('fd-meta-protect').textContent = L.optFdProtectMeta;
    document.getElementById('fd-lbl-tabs').textContent = L.optFdTabsLabel;

    document.getElementById('nav-lbl-domains').textContent = L.optNavDomains;
    document.getElementById('nav-lbl-tabs').textContent = L.optNavTabs;
    document.getElementById('nav-lbl-conn').textContent = L.optNavConn;

    document.getElementById('side-engine-title').textContent = L.optSideEngineTitle;
    document.getElementById('side-engine-desc').textContent = L.optSideEngineDesc;
    document.getElementById('btn-open-engine').textContent = L.optSideEngineBtn;
    document.getElementById('btn-open-guide').textContent = L.optSideGuideBtn;

    document.getElementById('dom-title').textContent = L.optDomTitle;
    document.getElementById('dom-desc').textContent = L.optDomDesc;
    document.getElementById('btn-open-import').textContent = L.optDomImport;
    document.getElementById('btn-export-domains').textContent = L.optDomExport;
    document.getElementById('inp-domain-search').placeholder = L.optDomSearchPlaceholder;
    document.getElementById('inp-domain-add').placeholder = L.optDomAddPlaceholder;
    document.getElementById('btn-domain-add').textContent = L.optDomAddBtn;
    document.getElementById('preset-lbl').textContent = L.optDomPresetLbl;
    document.getElementById('preset-finance').textContent = L.optDomPresetFinance;
    document.getElementById('preset-mail').textContent = L.optDomPresetMail;
    document.getElementById('preset-vault').textContent = L.optDomPresetVault;
    document.getElementById('preset-cloud').textContent = L.optDomPresetCloud;
    document.getElementById('th-dom-host').textContent = L.optDomThDomain;
    document.getElementById('th-dom-status').textContent = L.optDomThStatus;
    document.getElementById('th-dom-action').textContent = L.optDomThAction;
    document.getElementById('btn-bulk-clear-sel').textContent = L.optDomClearSel;
    document.getElementById('btn-bulk-delete').textContent = L.optDomBulkDelete;

    document.getElementById('tabs-title').textContent = L.optTabsTitle;
    document.getElementById('tabs-desc').textContent = L.optTabsDesc;
    document.getElementById('btn-detach-all').textContent = L.optTabsDetachAll;
    document.getElementById('th-tab-site').textContent = L.optTabsThSite;
    document.getElementById('th-tab-mode').textContent = L.optTabsThMode;
    document.getElementById('th-tab-saved').textContent = L.optTabsThSaved;
    document.getElementById('th-tab-action').textContent = L.optTabsThAction;

    document.getElementById('conn-title').textContent = L.optConnTitle;
    document.getElementById('conn-desc').textContent = L.optConnDesc;
    document.getElementById('btn-save-conn').textContent = L.optConnSave;
    document.getElementById('lbl-port').textContent = L.settingsPort;
    document.getElementById('lbl-token').textContent = L.settingsToken;
    document.getElementById('inp-token').placeholder = L.settingsTokenPlaceholder;
    const tokInp = document.getElementById('inp-token');
    document.getElementById('btn-toggle-token').textContent = tokInp.type === 'text' ? L.optConnHide : L.optConnShow;
    document.getElementById('lbl-conn-lang').textContent = L.optConnLangTitle;
    document.getElementById('lbl-conn-lang-sub').textContent = L.optConnLangSub;
    document.getElementById('lbl-conn-allow').textContent = L.allowAiTitle;
    document.getElementById('lbl-conn-allow-sub').textContent = L.optConnAllowSub;
    document.getElementById('lbl-conn-bg').textContent = L.openBgTitle;
    document.getElementById('lbl-conn-bg-sub').textContent = L.optConnBgSub;
    document.getElementById('lbl-conn-ver').textContent = L.optConnVerTitle;
    document.getElementById('lbl-conn-ver-sub').textContent = L.optConnVerSub;
    document.getElementById('val-conn-ver').textContent = 'v' + ver;
    document.getElementById('lbl-conn-perm').textContent = L.optConnPermTitle;
    document.getElementById('lbl-conn-perm-sub').textContent = L.optConnPermSub;
    document.getElementById('val-conn-perm').textContent = L.optConnPermLocked;

    document.getElementById('lbl-import-title').textContent = L.optImportTitle;
    document.getElementById('lbl-import-desc').textContent = L.optImportDesc;
    document.getElementById('btn-cancel-import').textContent = L.optImportCancel;
    document.getElementById('btn-confirm-import').textContent = L.optImportConfirm;

    document.querySelectorAll('#lang-seg .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });
  }

  function renderFlightDeck() {
    if (!currentState) return;
    const L = I18N.getDict(currentLang);
    const ver = getExtVersion();
    const port = (currentState.settings && currentState.settings.port) || 19384;
    const isOnline = Boolean(currentState.connected);
    const domains = Array.isArray(currentState.blockedDomains) ? currentState.blockedDomains : [];
    const tabs = Array.isArray(currentState.managedTabs) ? currentState.managedTabs : [];
    const allowAi = !currentState.settings || currentState.settings.allowAiControl !== false;
    const openBg = !currentState.settings || currentState.settings.openInBackground !== false;

    document.getElementById('fd-val-bridge').textContent = `127.0.0.1:${port}`;
    const bridgeMeta = document.getElementById('fd-meta-bridge');
    bridgeMeta.textContent = isOnline ? L.optFdBridgeOnline(ver) : L.optFdBridgeOffline(ver);
    bridgeMeta.classList.toggle('is-warn', !isOnline);

    document.getElementById('fd-val-protect').textContent = L.optFdProtectVal(domains.length);
    document.getElementById('side-domain-count').textContent = String(domains.length);

    document.getElementById('fd-val-tabs').textContent = L.optFdTabsVal(tabs.length);
    document.getElementById('side-tab-count').textContent = String(tabs.length);
    const tabsMeta = document.getElementById('fd-meta-tabs');
    if (!allowAi) {
      tabsMeta.textContent = L.optFdTabsOff;
      tabsMeta.classList.add('is-warn');
    } else {
      tabsMeta.textContent = openBg ? L.optFdTabsBg : L.optFdTabsFg;
      tabsMeta.classList.remove('is-warn');
    }
  }

  function updateBulkBar(filtered) {
    const L = I18N.getDict(currentLang);
    const bar = document.getElementById('domain-bulk-bar');
    const count = selectedDomains.size;
    bar.classList.toggle('hidden', count === 0);
    document.getElementById('bulk-selected-text').textContent = L.optDomSelected(count);
    const allChecked = filtered.length > 0 && filtered.every((host) => selectedDomains.has(host));
    document.getElementById('chk-select-all').checked = allChecked;
  }

  function renderDomains() {
    const L = I18N.getDict(currentLang);
    const domains = Array.isArray(currentState && currentState.blockedDomains)
      ? currentState.blockedDomains
      : [];
    // Prune stale selections
    const domainSet = new Set(domains);
    for (const host of Array.from(selectedDomains)) {
      if (!domainSet.has(host)) selectedDomains.delete(host);
    }

    const q = searchQuery.trim().toLowerCase();
    const filtered = q ? domains.filter((host) => host.toLowerCase().includes(q)) : domains;
    document.getElementById('domain-filter-summary').textContent = L.optDomFilterSummary(
      filtered.length,
      domains.length
    );

    const tbody = document.getElementById('domain-tbody');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4;
      td.className = 'empty-cell';
      td.textContent = domains.length === 0 ? L.optDomEmpty : L.optDomNoMatch;
      tr.appendChild(td);
      tbody.appendChild(tr);
      updateBulkBar(filtered);
      return;
    }

    filtered.forEach((host) => {
      const tr = document.createElement('tr');

      const tdChk = document.createElement('td');
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = selectedDomains.has(host);
      chk.addEventListener('change', () => {
        if (chk.checked) selectedDomains.add(host);
        else selectedDomains.delete(host);
        updateBulkBar(filtered);
      });
      tdChk.appendChild(chk);

      const tdHost = document.createElement('td');
      const hostSpan = document.createElement('span');
      hostSpan.className = 'domain-host';
      hostSpan.textContent = host;
      tdHost.appendChild(hostSpan);

      const tdStatus = document.createElement('td');
      const statusSpan = document.createElement('span');
      statusSpan.className = 'status-text';
      statusSpan.textContent = L.optDomStatusText;
      tdStatus.appendChild(statusSpan);

      const tdAction = document.createElement('td');
      tdAction.style.textAlign = 'right';
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn btn-sm btn-danger';
      rmBtn.textContent = L.optDomRemove;
      rmBtn.addEventListener('click', async () => {
        await sendMsg({ action: 'removeBlockedDomain', domain: host });
        selectedDomains.delete(host);
        showToast(L.optDomRemoved(host));
        await refreshAll();
      });
      tdAction.appendChild(rmBtn);

      tr.appendChild(tdChk);
      tr.appendChild(tdHost);
      tr.appendChild(tdStatus);
      tr.appendChild(tdAction);
      tbody.appendChild(tr);
    });

    updateBulkBar(filtered);
  }

  function renderTabs() {
    const L = I18N.getDict(currentLang);
    const tabs = Array.isArray(currentState && currentState.managedTabs)
      ? currentState.managedTabs
      : [];
    const openBg = !currentState || !currentState.settings || currentState.settings.openInBackground !== false;
    const detachAllBtn = document.getElementById('btn-detach-all');
    detachAllBtn.disabled = tabs.length === 0;

    const tbody = document.getElementById('tabs-tbody');
    tbody.innerHTML = '';

    if (tabs.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4;
      td.className = 'empty-cell';
      td.textContent = L.optTabsEmpty;
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    tabs.forEach((tab) => {
      const tr = document.createElement('tr');

      const tdSite = document.createElement('td');
      const wrap = document.createElement('div');
      wrap.className = 'tab-site';
      const titleEl = document.createElement('span');
      titleEl.className = 'tab-title';
      titleEl.textContent = tab.title || `tab:${tab.tabId}`;
      const urlEl = document.createElement('span');
      urlEl.className = 'tab-url';
      urlEl.textContent = tab.url || '';
      wrap.appendChild(titleEl);
      wrap.appendChild(urlEl);
      tdSite.appendChild(wrap);

      const tdMode = document.createElement('td');
      const modeSpan = document.createElement('span');
      modeSpan.className = 'status-text';
      modeSpan.textContent = openBg ? L.optTabsModeBg : L.optTabsModeFg;
      tdMode.appendChild(modeSpan);

      const tdSaved = document.createElement('td');
      tdSaved.className = 'mono';
      const tok = Number(tab.savedTokens) || 0;
      tdSaved.textContent = `${I18N.formatCompactNumber(tok)} ${L.savingsTokensUnit}`;

      const tdAction = document.createElement('td');
      tdAction.style.textAlign = 'right';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm btn-danger';
      btn.textContent = L.optTabsDetach;
      btn.addEventListener('click', async () => {
        await sendMsg({ action: 'detachTab', tabId: tab.tabId });
        showToast(L.optTabsDetachedOne);
        await refreshAll();
      });
      tdAction.appendChild(btn);

      tr.appendChild(tdSite);
      tr.appendChild(tdMode);
      tr.appendChild(tdSaved);
      tr.appendChild(tdAction);
      tbody.appendChild(tr);
    });
  }

  function renderConnectionForm() {
    if (!currentState || !currentState.settings) return;
    const s = currentState.settings;
    document.getElementById('inp-port').value = String(s.port || 19384);
    document.getElementById('inp-token').value = s.token || '';
    document.getElementById('opt-allow-ai').checked = s.allowAiControl !== false;
    document.getElementById('opt-bg-open').checked = s.openInBackground !== false;
  }

  async function refreshAll(syncForm) {
    currentState = await sendMsg({ action: 'getState' });
    currentLang = I18N.resolveLang(currentState.settings && currentState.settings.lang);
    applyStaticLabels();
    renderFlightDeck();
    renderDomains();
    renderTabs();
    if (syncForm !== false) {
      renderConnectionForm();
    }
  }

  // Navigation
  document.querySelectorAll('.side-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
  });
  window.addEventListener('hashchange', () => {
    switchPanel(resolvePanelFromHash(), false);
  });

  // Theme & Language
  document.getElementById('btn-theme').addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try {
      localStorage.setItem('airbrowse_ext_theme', currentTheme);
    } catch {}
    applyStaticLabels();
  });

  async function setLanguage(nextLang) {
    currentLang = nextLang;
    await sendMsg({ action: 'setSettings', patch: { lang: nextLang }, reconnect: false });
    await refreshAll(false);
  }

  document.getElementById('btn-lang').addEventListener('click', () => {
    void setLanguage(currentLang === 'zh-CN' ? 'en' : 'zh-CN');
  });

  document.querySelectorAll('#lang-seg .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      void setLanguage(btn.dataset.lang);
    });
  });

  // Sidebar links
  document.getElementById('btn-open-engine').addEventListener('click', async () => {
    const res = await sendMsg({ action: 'openConsole' });
    if (!res || !res.ok) {
      showToast(I18N.getDict(currentLang).optConnEngineOffline);
    }
  });

  document.getElementById('btn-open-guide').addEventListener('click', async () => {
    await sendMsg({ action: 'openOnboarding' });
  });

  // Domain Protection interactions
  document.getElementById('inp-domain-search').addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    renderDomains();
  });

  async function submitSingleDomain() {
    const L = I18N.getDict(currentLang);
    const inp = document.getElementById('inp-domain-add');
    const raw = (inp.value || '').trim();
    if (!raw) return;
    const prevDomains = Array.isArray(currentState && currentState.blockedDomains)
      ? currentState.blockedDomains
      : [];
    const res = await sendMsg({ action: 'addBlockedDomain', domain: raw });
    if (!res || !res.ok) {
      showToast(L.optDomInvalid);
      return;
    }
    inp.value = '';
    if (prevDomains.includes(res.domain)) {
      showToast(L.optDomExists(res.domain));
    } else {
      showToast(L.optDomAdded(res.domain));
    }
    await refreshAll(false);
  }

  document.getElementById('btn-domain-add').addEventListener('click', () => void submitSingleDomain());
  document.getElementById('inp-domain-add').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void submitSingleDomain();
    }
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const group = PRESET_GROUPS[btn.dataset.preset] || [];
      if (group.length === 0) return;
      const res = await sendMsg({ action: 'bulkAddBlockedDomains', domains: group });
      showToast(I18N.getDict(currentLang).optDomBulkAdded(res.addedCount || 0));
      await refreshAll(false);
    });
  });

  document.getElementById('chk-select-all').addEventListener('change', (e) => {
    const domains = Array.isArray(currentState && currentState.blockedDomains)
      ? currentState.blockedDomains
      : [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = q ? domains.filter((h) => h.toLowerCase().includes(q)) : domains;
    filtered.forEach((host) => {
      if (e.target.checked) selectedDomains.add(host);
      else selectedDomains.delete(host);
    });
    renderDomains();
  });

  document.getElementById('btn-bulk-clear-sel').addEventListener('click', () => {
    selectedDomains.clear();
    renderDomains();
  });

  document.getElementById('btn-bulk-delete').addEventListener('click', async () => {
    const list = Array.from(selectedDomains);
    if (list.length === 0) return;
    const res = await sendMsg({ action: 'bulkRemoveBlockedDomains', domains: list });
    selectedDomains.clear();
    showToast(I18N.getDict(currentLang).optDomBulkRemoved(res.removedCount || list.length));
    await refreshAll(false);
  });

  // Bulk Import Modal
  const importModal = document.getElementById('import-modal');
  function closeImportModal() {
    importModal.classList.add('hidden');
  }

  document.getElementById('btn-open-import').addEventListener('click', () => {
    document.getElementById('txt-bulk-import').value = '';
    importModal.classList.remove('hidden');
    document.getElementById('txt-bulk-import').focus();
  });
  document.getElementById('btn-close-import').addEventListener('click', closeImportModal);
  document.getElementById('btn-cancel-import').addEventListener('click', closeImportModal);
  importModal.addEventListener('click', (e) => {
    if (e.target === importModal) closeImportModal();
  });

  document.getElementById('btn-confirm-import').addEventListener('click', async () => {
    const raw = (document.getElementById('txt-bulk-import').value || '').trim();
    if (!raw) {
      closeImportModal();
      return;
    }
    let parsed = [];
    if (raw.startsWith('[')) {
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) parsed = arr.map(String);
      } catch {
        parsed = raw.split(/[\n,;]+/);
      }
    } else {
      parsed = raw.split(/[\n,;]+/);
    }
    const res = await sendMsg({ action: 'bulkAddBlockedDomains', domains: parsed });
    closeImportModal();
    showToast(I18N.getDict(currentLang).optDomBulkAdded(res.addedCount || 0));
    await refreshAll(false);
  });

  // Export JSON
  document.getElementById('btn-export-domains').addEventListener('click', () => {
    const domains = Array.isArray(currentState && currentState.blockedDomains)
      ? currentState.blockedDomains
      : [];
    const blob = new Blob([JSON.stringify(domains, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `airbrowse-protected-domains-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast(I18N.getDict(currentLang).optDomExported(domains.length));
  });

  // Tabs Panel
  document.getElementById('btn-detach-all').addEventListener('click', async () => {
    await sendMsg({ action: 'detachAllTabs' });
    showToast(I18N.getDict(currentLang).optTabsDetachedAll);
    await refreshAll(false);
  });

  // Connection & Preferences Panel
  document.getElementById('btn-toggle-token').addEventListener('click', () => {
    const inp = document.getElementById('inp-token');
    const L = I18N.getDict(currentLang);
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    document.getElementById('btn-toggle-token').textContent = show ? L.optConnHide : L.optConnShow;
  });

  document.getElementById('btn-save-conn').addEventListener('click', async () => {
    const port = Number(document.getElementById('inp-port').value) || 19384;
    const token = (document.getElementById('inp-token').value || '').trim();
    await sendMsg({
      action: 'setSettings',
      patch: { port, token },
      reconnect: true,
    });
    showToast(I18N.getDict(currentLang).optConnSavedToast(port));
    setTimeout(() => void refreshAll(false), 350);
  });

  document.getElementById('opt-allow-ai').addEventListener('change', async (e) => {
    await sendMsg({ action: 'setAllowAiControl', allowAiControl: e.target.checked });
    await refreshAll(false);
  });

  document.getElementById('opt-bg-open').addEventListener('change', async (e) => {
    await sendMsg({
      action: 'setSettings',
      patch: { openInBackground: e.target.checked },
      reconnect: false,
    });
    await refreshAll(false);
  });

  // Listen to live bridge state changes from background.js
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'bridgeStateChanged') {
      void refreshAll(false);
    }
  });

  // Refresh managed tabs periodically while viewing the Tabs panel
  setInterval(() => {
    if (activePanel === 'tabs') {
      void refreshAll(false);
    }
  }, 2500);

  initTheme();
  switchPanel(resolvePanelFromHash(), false);
  void refreshAll(true);
})();
