(function () {
  const I18N = window.AirBrowseI18n;
  let currentLang = I18N.detectDefaultLang();
  let currentState = null;
  let savingsData = null;
  let protectPanelOpen = false;
  let attachCopiedFeedbackUntil = 0;

  function buildTabTakeoverPrompt(tabId, rawTitle) {
    const L = I18N.getDict(currentLang);
    const cleanTitle = String(rawTitle || '').replace(/\s+/g, ' ').trim().slice(0, 48);
    return L.takeoverPromptTemplate(tabId, cleanTitle);
  }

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
    document.getElementById('lbl-open-bg').textContent = L.openBgTitle;
    document.getElementById('lbl-open-bg-sub').textContent = L.openBgSub;
    document.getElementById('lbl-protect-title').textContent = L.protectTitle;
    document.getElementById('inp-protect-domain').placeholder = L.protectInputPlaceholder;
    document.getElementById('btn-add-protect-domain').textContent = L.protectBtnAdd;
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

  function renderDomainProtection() {
    const L = I18N.getDict(currentLang);
    const domains = Array.isArray(currentState && currentState.blockedDomains)
      ? currentState.blockedDomains
      : [];
    const activeTab = currentState && currentState.activeTab;
    const host = (activeTab && activeTab.host) || '';
    const protectedMatch = (activeTab && activeTab.protectedDomain) || '';

    const subEl = document.getElementById('lbl-protect-sub');
    if (protectedMatch) {
      subEl.textContent = L.protectSubCurrentActive(protectedMatch);
      subEl.classList.add('is-protected');
    } else if (domains.length > 0) {
      subEl.textContent = L.protectSubCount(domains.length);
      subEl.classList.remove('is-protected');
    } else {
      subEl.textContent = L.protectSubDefault;
      subEl.classList.remove('is-protected');
    }

    const currentBtn = document.getElementById('btn-protect-current');
    if (host) {
      currentBtn.classList.remove('hidden');
      currentBtn.classList.toggle('is-active', Boolean(protectedMatch));
      currentBtn.textContent = protectedMatch ? L.protectBtnProtected : L.protectBtnProtect;
      currentBtn.title = host;
    } else {
      currentBtn.classList.add('hidden');
    }

    const manageBtn = document.getElementById('btn-toggle-protect-panel');
    manageBtn.textContent = protectPanelOpen
      ? L.protectBtnCollapse
      : L.protectBtnManage(domains.length);

    const panel = document.getElementById('protect-panel');
    panel.classList.toggle('hidden', !protectPanelOpen);

    const listEl = document.getElementById('protect-domain-list');
    listEl.innerHTML = '';
    if (domains.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'protect-empty';
      empty.textContent = L.protectEmptyHint;
      listEl.appendChild(empty);
      return;
    }

    for (const domain of domains) {
      const chip = document.createElement('span');
      chip.className = 'protect-chip mono';
      const label = document.createElement('span');
      label.textContent = domain;
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'protect-chip-rm';
      rmBtn.setAttribute('aria-label', `Remove ${domain}`);
      rmBtn.textContent = '×';
      rmBtn.addEventListener('click', async () => {
        await sendMsg({ action: 'removeBlockedDomain', domain });
        await refreshAll();
      });
      chip.appendChild(label);
      chip.appendChild(rmBtn);
      listEl.appendChild(chip);
    }
  }

  function renderDisconnectedDiagnostics() {
    const L = I18N.getDict(currentLang);
    const diag = (currentState && currentState.diagnostic) || {
      code: 'bridge_offline',
      port: (currentState && currentState.settings && currentState.settings.port) || 19384,
    };
    const port = diag.port || 19384;
    const banner = document.getElementById('diag-banner');
    const defaultBox = document.getElementById('offline-default-box');
    const titleEl = document.getElementById('lbl-diag-title');
    const descEl = document.getElementById('lbl-diag-desc');
    const actionBtn = document.getElementById('btn-diag-action');
    const targetEl = document.getElementById('lbl-offline-target');

    if (targetEl) {
      targetEl.textContent = L.diagTargetHint(port);
    }

    if (diag.code === 'token_mismatch') {
      banner.classList.remove('hidden');
      defaultBox.classList.add('hidden');
      titleEl.textContent = L.diagTokenTitle;
      descEl.textContent = L.diagTokenDesc;
      actionBtn.textContent = L.diagTokenAction;
      actionBtn.dataset.heal = 'clear_token';
      return;
    }

    if (diag.code === 'wrong_port_found_default') {
      const defPort = diag.suggestedPort || 19384;
      banner.classList.remove('hidden');
      defaultBox.classList.add('hidden');
      titleEl.textContent = L.diagPortTitle(port, defPort);
      descEl.textContent = L.diagPortDesc(port, defPort);
      actionBtn.textContent = L.diagPortAction(defPort);
      actionBtn.dataset.heal = 'switch_default_port';
      return;
    }

    if (diag.code === 'port_conflict') {
      banner.classList.remove('hidden');
      defaultBox.classList.add('hidden');
      titleEl.textContent = L.diagConflictTitle(port);
      descEl.textContent = L.diagConflictDesc(port);
      actionBtn.textContent = L.diagConflictAction;
      actionBtn.dataset.heal = 'open_settings';
      return;
    }

    banner.classList.add('hidden');
    defaultBox.classList.remove('hidden');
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
      document.getElementById('inp-open-bg').checked = currentState.settings.openInBackground !== false;
    }
    document.getElementById('btn-lang-zh').classList.toggle('active', currentLang === 'zh-CN');
    document.getElementById('btn-lang-en').classList.toggle('active', currentLang === 'en');

    const managedCount = Array.isArray(currentState.managedTabs) ? currentState.managedTabs.length : 0;
    document.getElementById('lbl-managed-count').textContent = L.managedTabsCount(managedCount);

    const tabWrap = document.getElementById('tab-action-wrap');
    const tabBtn = document.getElementById('btn-toggle-tab');
    const copyPromptBtn = document.getElementById('btn-copy-tab-prompt');
    const tabNote = document.getElementById('lbl-tab-managed-note');
    const activeTab = currentState.activeTab;

    if (activeTab && activeTab.managed) {
      tabWrap.classList.remove('hidden');
      copyPromptBtn.classList.remove('hidden');
      copyPromptBtn.disabled = false;
      copyPromptBtn.className = 'btn btn-primary btn-full';
      copyPromptBtn.textContent = L.btnCopyTakeoverPrompt;
      tabBtn.disabled = false;
      tabBtn.className = 'btn btn-danger-outline btn-full';
      tabBtn.textContent = L.btnDetachTab;
      tabNote.textContent = Date.now() < attachCopiedFeedbackUntil ? L.btnAttachCopied : L.currentTabManaged;
      tabNote.classList.remove('hidden');
    } else if (activeTab && activeTab.attachable && !activeTab.protectedDomain) {
      tabWrap.classList.remove('hidden');
      copyPromptBtn.classList.add('hidden');
      tabBtn.disabled = false;
      tabBtn.className = 'btn btn-primary btn-full';
      tabBtn.textContent = L.btnAttachTab;
      tabNote.classList.add('hidden');
    } else {
      tabWrap.classList.add('hidden');
      copyPromptBtn.classList.add('hidden');
      tabNote.classList.add('hidden');
    }

    if (isOnline) {
      renderTaskPulse();
      renderSavings();
      renderDomainProtection();
    } else {
      renderDisconnectedDiagnostics();
    }
  }

  function renderTaskPulse() {
    const card = document.getElementById('task-pulse-card');
    if (!card) return;
    const pulse = currentState && currentState.taskPulse;
    if (!pulse) {
      card.classList.add('hidden');
      card.classList.remove('is-gate');
      return;
    }
    const L = I18N.getDict(currentLang);
    const isGate = pulse.status === 'auth_required' || pulse.status === 'captcha_required';
    card.classList.remove('hidden');
    card.classList.toggle('is-gate', isGate);
    const titleEl = document.getElementById('lbl-pulse-title');
    if (pulse.status === 'auth_required') {
      titleEl.textContent = L.pulseAuthTitle;
    } else if (pulse.status === 'captcha_required') {
      titleEl.textContent = L.pulseCaptchaTitle;
    } else {
      titleEl.textContent = L.pulseRunningTitle;
    }
    const stepEl = document.getElementById('val-pulse-step');
    if (!isGate && pulse.stepIndex && pulse.totalSteps) {
      stepEl.textContent = L.pulseStepCounter(pulse.stepIndex, pulse.totalSteps);
      stepEl.classList.remove('hidden');
    } else {
      stepEl.classList.add('hidden');
    }
    let host = '';
    try {
      if (pulse.url) host = new URL(pulse.url).hostname;
    } catch {}
    const metaEl = document.getElementById('val-pulse-meta');
    metaEl.textContent = [pulse.title, host].filter(Boolean).join(' · ') || host || '';
    metaEl.classList.toggle('hidden', !metaEl.textContent);
    const sumEl = document.getElementById('val-pulse-summary');
    sumEl.textContent = pulse.stepSummary || '';
    sumEl.classList.toggle('hidden', !sumEl.textContent);
    const stopBtn = document.getElementById('btn-emergency-stop');
    const dismissBtn = document.getElementById('btn-dismiss-pulse');
    if (isGate) {
      stopBtn.classList.add('hidden');
      dismissBtn.textContent = L.btnDismissPulse;
      dismissBtn.classList.remove('hidden');
    } else {
      dismissBtn.classList.add('hidden');
      stopBtn.disabled = false;
      stopBtn.textContent = L.btnEmergencyStop;
      stopBtn.classList.remove('hidden');
    }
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
      } else if (probe && probe.diagnostic) {
        currentState = { ...currentState, diagnostic: probe.diagnostic };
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
    const hidden = drawer.classList.toggle('hidden');
    btn.classList.toggle('active', !hidden);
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

  document.getElementById('inp-open-bg').addEventListener('change', async (e) => {
    await sendMsg({
      action: 'setSettings',
      patch: { openInBackground: e.target.checked },
      reconnect: false,
    });
    await refreshAll();
  });

  document.getElementById('btn-protect-current').addEventListener('click', async () => {
    const btn = document.getElementById('btn-protect-current');
    btn.disabled = true;
    await sendMsg({ action: 'toggleCurrentDomainProtection' });
    await refreshAll();
    btn.disabled = false;
  });

  document.getElementById('btn-toggle-protect-panel').addEventListener('click', () => {
    protectPanelOpen = !protectPanelOpen;
    document.getElementById('lbl-protect-error').classList.add('hidden');
    renderDomainProtection();
    if (protectPanelOpen) {
      document.getElementById('inp-protect-domain').focus();
    }
  });

  async function submitProtectedDomain() {
    const input = document.getElementById('inp-protect-domain');
    const errEl = document.getElementById('lbl-protect-error');
    const L = I18N.getDict(currentLang);
    const raw = input.value.trim();
    if (!raw) return;
    const res = await sendMsg({ action: 'addBlockedDomain', domain: raw });
    if (!res || !res.ok) {
      errEl.textContent = L.protectInvalidHint;
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    input.value = '';
    await refreshAll();
  }

  document.getElementById('btn-add-protect-domain').addEventListener('click', () => {
    void submitProtectedDomain();
  });

  document.getElementById('inp-protect-domain').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void submitProtectedDomain();
    }
  });

  document.getElementById('btn-popup-guide').addEventListener('click', async () => {
    await sendMsg({ action: 'openOnboarding' });
    window.close();
  });

  document.getElementById('btn-toggle-tab').addEventListener('click', async () => {
    const btn = document.getElementById('btn-toggle-tab');
    btn.disabled = true;
    const res = await sendMsg({ action: 'toggleCurrentTab' });
    if (res && res.ok && res.managed && typeof res.tabId === 'number') {
      const promptText = buildTabTakeoverPrompt(res.tabId, res.title);
      await navigator.clipboard.writeText(promptText).catch(() => {});
      attachCopiedFeedbackUntil = Date.now() + 2600;
      setTimeout(() => {
        if (currentState && currentState.activeTab && currentState.activeTab.managed) {
          const noteEl = document.getElementById('lbl-tab-managed-note');
          if (noteEl) noteEl.textContent = I18N.getDict(currentLang).currentTabManaged;
        }
      }, 2700);
    }
    await refreshAll();
  });

  document.getElementById('btn-copy-tab-prompt').addEventListener('click', async () => {
    const activeTab = currentState && currentState.activeTab;
    if (!activeTab || typeof activeTab.tabId !== 'number') return;
    const btn = document.getElementById('btn-copy-tab-prompt');
    const L = I18N.getDict(currentLang);
    const promptText = buildTabTakeoverPrompt(activeTab.tabId, activeTab.title);
    await navigator.clipboard.writeText(promptText).catch(() => {});
    btn.textContent = L.btnTakeoverPromptCopied;
    btn.classList.add('btn-copied');
    setTimeout(() => {
      btn.textContent = L.btnCopyTakeoverPrompt;
      btn.classList.remove('btn-copied');
    }, 1800);
  });

  document.getElementById('btn-emergency-stop').addEventListener('click', async () => {
    const btn = document.getElementById('btn-emergency-stop');
    const L = I18N.getDict(currentLang);
    btn.disabled = true;
    btn.textContent = L.btnEmergencyStopped;
    await sendMsg({ action: 'emergencyStopTask' });
    setTimeout(() => { void refreshAll(); }, 350);
  });

  document.getElementById('btn-dismiss-pulse').addEventListener('click', async () => {
    await sendMsg({ action: 'dismissTaskPulse' });
    await refreshAll();
  });

  setInterval(async () => {
    if (!currentState || !currentState.connected) return;
    if (!currentState.taskPulse || !currentState.taskPulse.active) return;
    const nextState = await sendMsg({ action: 'getState' });
    if (nextState) {
      currentState = nextState;
      renderTaskPulse();
    }
  }, 1200);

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

  document.getElementById('btn-diag-action').addEventListener('click', async () => {
    const btn = document.getElementById('btn-diag-action');
    const heal = btn.dataset.heal || '';
    const L = I18N.getDict(currentLang);
    if (heal === 'open_settings') {
      const drawer = document.getElementById('settings-drawer');
      const toggleBtn = document.getElementById('btn-toggle-settings');
      const adv = document.getElementById('advanced-settings');
      drawer.classList.remove('hidden');
      toggleBtn.classList.add('active');
      if (adv) adv.open = true;
      syncAdvancedActionLabel();
      document.getElementById('inp-port').focus();
      return;
    }
    btn.disabled = true;
    btn.textContent = L.statusConnecting;
    if (heal === 'clear_token') {
      await sendMsg({ action: 'clearTokenAndReconnect' });
    } else if (heal === 'switch_default_port') {
      await sendMsg({ action: 'switchToDefaultPortAndReconnect' });
    }
    await new Promise((r) => setTimeout(r, 350));
    await refreshAll();
    btn.disabled = false;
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
