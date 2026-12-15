(function () {
  const I18N = window.AirBrowseI18n;
  let currentLang = I18N.detectDefaultLang();
  let currentState = null;
  let savingsData = null;

  function sendMsg(payload) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(payload, (res) => {
        resolve(res || {});
      });
    });
  }

  function applyStaticLabels() {
    const L = I18N.getDict(currentLang);
    document.documentElement.lang = currentLang;
    document.getElementById('lbl-app-name').textContent = L.appName;
    document.getElementById('lbl-settings-advanced').textContent = L.settingsAdvancedTitle;
    syncAdvancedActionLabel();
    document.getElementById('lbl-settings-port').textContent = L.settingsPort;
    document.getElementById('lbl-settings-port-hint').textContent = L.settingsPortHint;
    document.getElementById('lbl-settings-token').textContent = L.settingsToken;
    document.getElementById('lbl-settings-token-hint').textContent = L.settingsTokenHint;
    document.getElementById('inp-token').placeholder = L.settingsTokenPlaceholder;
    document.getElementById('lbl-settings-lang').textContent = '语言 / Language';
    document.getElementById('btn-save-settings').textContent = L.settingsSave;
    document.getElementById('btn-replay-guide').textContent = L.settingsReplayGuide;

    document.getElementById('lbl-allow-ai').textContent = L.allowAiTitle;
    document.getElementById('lbl-allow-ai-sub').textContent = L.allowAiSub;
    document.getElementById('lbl-guide-title').textContent = L.guideRowTitle;
    document.getElementById('lbl-guide-sub').textContent = L.guideRowSub;
    document.getElementById('lbl-guide-action').textContent = L.guideRowAction;
    document.getElementById('lbl-savings-total-title').textContent = L.savingsTotalTitle;
    document.getElementById('lbl-savings-today').textContent = L.savingsTodayLabel;
    document.getElementById('lbl-savings-tag').textContent = L.savingsTag;
    document.getElementById('lbl-savings-unit').textContent = L.savingsTokensUnit;
    document.getElementById('lbl-noise-k').textContent = L.savingsNoiseLabel;
    document.getElementById('lbl-turns-k').textContent = L.savingsTurnsLabel;
    document.getElementById('total-empty-hint').textContent = L.savingsTotalEmpty;
    document.getElementById('btn-open-console').textContent = L.openConsole;

    document.getElementById('lbl-offline-title').textContent = L.offlineTitle;
    document.getElementById('lbl-offline-desc').textContent = L.offlineDesc;
    document.getElementById('btn-copy-cmd').textContent = L.btnCopyCmd;
    document.getElementById('btn-reconnect').textContent = L.btnReconnect;
    document.getElementById('btn-open-guide').textContent = L.btnOpenGuide;
  }

  function renderSavings() {
    const L = I18N.getDict(currentLang);
    const all = (savingsData && savingsData.all) || savingsData || null;
    const today = savingsData || null;

    const totalTokensEl = document.getElementById('val-total-tokens');
    const totalCostEl = document.getElementById('val-total-cost');
    const totalMetricsRow = document.getElementById('total-metrics-row');
    const totalEmptyHint = document.getElementById('total-empty-hint');

    if (all && all.totalCalls > 0) {
      totalTokensEl.textContent = I18N.formatCompactNumber(all.savedTokens || 0);
      totalCostEl.textContent = `${L.savingsCostLabel} ${I18N.formatCurrency(all, currentLang)}`;
      totalCostEl.classList.remove('hidden');
      document.getElementById('val-total-noise').textContent = `${Number(
        all.payloadReductionPct || 0
      ).toFixed(1)}%`;
      document.getElementById('val-total-turns').textContent = `${Number(
        all.savedTurns || 0
      )} ${L.savingsTurnsUnit}`;
      totalMetricsRow.classList.remove('hidden');
      totalEmptyHint.classList.add('hidden');
    } else {
      totalTokensEl.textContent = '0';
      totalCostEl.classList.add('hidden');
      totalMetricsRow.classList.add('hidden');
      totalEmptyHint.classList.remove('hidden');
    }

    const todayValEl = document.getElementById('val-today-summary');
    if (today && today.totalCalls > 0) {
      todayValEl.classList.remove('is-empty');
      const tokStr = I18N.formatCompactNumber(today.savedTokens || 0);
      const curStr = I18N.formatCurrency(today, currentLang);
      todayValEl.textContent = `+${tokStr} ${L.savingsTokensUnit} · ${curStr}`;
    } else {
      todayValEl.classList.add('is-empty');
      todayValEl.textContent = L.savingsTodayEmpty;
    }
  }

  function renderState() {
    if (!currentState) return;
    const L = I18N.getDict(currentLang);
    const isOnline = Boolean(currentState.connected);

    const statusChip = document.getElementById('status-chip');
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    statusChip.classList.toggle('online', isOnline);
    statusDot.classList.toggle('online', isOnline);
    statusText.textContent = isOnline ? L.statusConnected : L.statusDisconnected;

    document.getElementById('view-connected').classList.toggle('hidden', !isOnline);
    document.getElementById('view-disconnected').classList.toggle('hidden', isOnline);

    if (currentState.settings) {
      document.getElementById('inp-port').value = String(currentState.settings.port || 19384);
      document.getElementById('inp-token').value = currentState.settings.token || '';
      document.getElementById('inp-allow-ai').checked = currentState.settings.allowAiControl !== false;
    }
    document.getElementById('btn-lang-zh').classList.toggle('active', currentLang === 'zh-CN');
    document.getElementById('btn-lang-en').classList.toggle('active', currentLang === 'en');

    const managedCount = Array.isArray(currentState.managedTabs) ? currentState.managedTabs.length : 0;
    document.getElementById('lbl-managed-count').textContent = L.managedTabsCount(managedCount);

    const tabWrap = document.getElementById('tab-action-wrap');
    const tabBtn = document.getElementById('btn-toggle-tab');
    const tabNote = document.getElementById('lbl-tab-managed-note');
    const activeTab = currentState.activeTab;

    if (activeTab && activeTab.managed) {
      tabWrap.classList.remove('hidden');
      tabBtn.disabled = false;
      tabBtn.className = 'btn btn-danger-outline btn-full';
      tabBtn.textContent = L.btnDetachTab;
      tabNote.textContent = L.currentTabManaged;
      tabNote.classList.remove('hidden');
    } else {
      tabWrap.classList.add('hidden');
      tabNote.classList.add('hidden');
    }

    renderSavings();
  }

  async function refreshAll() {
    currentState = await sendMsg({ action: 'getState' });
    currentLang = I18N.resolveLang(currentState.settings && currentState.settings.lang);
    applyStaticLabels();

    if (!currentState.connected) {
      const probe = await sendMsg({ action: 'probeBridge' });
      if (probe && probe.ok) {
        await new Promise((r) => setTimeout(r, 250));
        currentState = await sendMsg({ action: 'getState' });
      }
    }

    if (currentState.connected) {
      const statsRes = await sendMsg({ action: 'fetchTodayStats' });
      savingsData = statsRes && statsRes.ok ? statsRes.stats : null;
    } else {
      savingsData = null;
    }

    renderState();
  }

  // Event Listeners
  document.getElementById('btn-toggle-settings').addEventListener('click', () => {
    const drawer = document.getElementById('settings-drawer');
    const btn = document.getElementById('btn-toggle-settings');
    const open = drawer.classList.toggle('hidden');
    btn.classList.toggle('active', !open);
  });

  function syncAdvancedActionLabel() {
    const L = I18N.getDict(currentLang);
    const details = document.getElementById('advanced-settings');
    const actionEl = document.getElementById('lbl-settings-advanced-action');
    if (actionEl) {
      actionEl.textContent = details && details.open ? L.settingsAdvancedCollapse : L.settingsAdvancedEdit;
    }
  }

  document.getElementById('advanced-settings').addEventListener('toggle', syncAdvancedActionLabel);

  async function switchLangImmediate(nextLang) {
    currentLang = I18N.resolveLang(nextLang);
    await sendMsg({
      action: 'setSettings',
      patch: { lang: currentLang },
      reconnect: false,
    });
    applyStaticLabels();
    renderState();
  }

  document.getElementById('btn-lang-zh').addEventListener('click', () => {
    void switchLangImmediate('zh-CN');
  });

  document.getElementById('btn-lang-en').addEventListener('click', () => {
    void switchLangImmediate('en');
  });

  document.getElementById('btn-save-settings').addEventListener('click', async () => {
    const port = Number(document.getElementById('inp-port').value) || 19384;
    const token = document.getElementById('inp-token').value.trim();
    await sendMsg({
      action: 'setSettings',
      patch: { port, token, lang: currentLang },
      reconnect: true,
    });
    const btn = document.getElementById('btn-save-settings');
    const L = I18N.getDict(currentLang);
    btn.textContent = L.settingsSaved;
    setTimeout(() => {
      document.getElementById('settings-drawer').classList.add('hidden');
      document.getElementById('btn-toggle-settings').classList.remove('active');
      void refreshAll();
    }, 450);
  });

  document.getElementById('btn-replay-guide').addEventListener('click', async () => {
    await sendMsg({ action: 'openOnboarding' });
    window.close();
  });

  document.getElementById('inp-allow-ai').addEventListener('change', async (e) => {
    await sendMsg({ action: 'setAllowAiControl', allowAiControl: e.target.checked });
    await refreshAll();
  });

  document.getElementById('btn-popup-guide').addEventListener('click', async () => {
    await sendMsg({ action: 'openOnboarding' });
    window.close();
  });

  document.getElementById('btn-toggle-tab').addEventListener('click', async () => {
    const btn = document.getElementById('btn-toggle-tab');
    btn.disabled = true;
    await sendMsg({ action: 'toggleCurrentTab' });
    await refreshAll();
  });

  document.getElementById('card-today-savings').addEventListener('click', async () => {
    await sendMsg({ action: 'openConsole' });
    window.close();
  });

  document.getElementById('btn-open-console').addEventListener('click', async () => {
    await sendMsg({ action: 'openConsole' });
    window.close();
  });

  document.getElementById('btn-copy-cmd').addEventListener('click', async () => {
    await navigator.clipboard.writeText('npx -y @aquelity/airbrowse@latest start').catch(() => {});
    const btn = document.getElementById('btn-copy-cmd');
    const L = I18N.getDict(currentLang);
    btn.textContent = L.btnCopied;
    btn.classList.add('btn-copied');
    setTimeout(() => {
      btn.textContent = L.btnCopyCmd;
      btn.classList.remove('btn-copied');
    }, 1800);
  });

  document.getElementById('btn-reconnect').addEventListener('click', async () => {
    const btn = document.getElementById('btn-reconnect');
    const L = I18N.getDict(currentLang);
    btn.disabled = true;
    btn.textContent = L.statusConnecting;
    await sendMsg({ action: 'reconnect' });
    await new Promise((r) => setTimeout(r, 350));
    await refreshAll();
    btn.disabled = false;
  });

  document.getElementById('btn-open-guide').addEventListener('click', async () => {
    await sendMsg({ action: 'openOnboarding' });
    window.close();
  });

  void refreshAll();
})();
