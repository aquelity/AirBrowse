(function () {
  const I18N = window.AirBrowseI18n;
  let currentLang = I18N.detectDefaultLang();
  let bridgePort = 19384;
  let detectedHealth = null;
  let pollTimer = null;

  function sendMsg(payload) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(payload, (res) => {
        resolve(res || {});
      });
    });
  }

  function flashCopied(btn, defaultLabel, copiedLabel) {
    btn.textContent = copiedLabel;
    btn.classList.add('btn-copied');
    setTimeout(() => {
      btn.textContent = defaultLabel;
      btn.classList.remove('btn-copied');
    }, 1800);
  }

  function renderText() {
    const L = I18N.getDict(currentLang);
    const isConnected = Boolean(detectedHealth && detectedHealth.ok);
    const ver = (detectedHealth && detectedHealth.version) || '1.1.0';
    document.documentElement.lang = currentLang;

    document.getElementById('onb-local-badge').textContent = L.onbBadgeLocal;
    document.getElementById('btn-github-link').textContent = L.onbGithubLink;
    document.getElementById('btn-switch-lang').textContent = L.onbSwitchLang;

    // Compact Hero
    const statusBadge = document.getElementById('hero-status-badge');
    statusBadge.className = isConnected ? 'badge badge-green' : 'badge badge-amber';
    statusBadge.textContent = isConnected
      ? L.onbExistBadge.replace('{version}', ver)
      : L.statusDisconnected;
    document.getElementById('hero-title').textContent = isConnected ? L.onbExistTitle : L.onbNewTitle;
    document.getElementById('hero-subtitle').textContent = L.onbNewSubtitle;
    document.getElementById('how-title').textContent = L.onbHowTitle;
    document.getElementById('how1-title').textContent = L.onbHow1Title;
    document.getElementById('how1-desc').textContent = L.onbHow1Desc;
    document.getElementById('how2-title').textContent = L.onbHow2Title;
    document.getElementById('how2-desc').textContent = L.onbHow2Desc;
    document.getElementById('how3-title').textContent = L.onbHow3Title;
    document.getElementById('how3-desc').textContent = L.onbHow3Desc;

    // Step 1: Local Service
    const step1Card = document.getElementById('step1-card');
    const step1Num = document.getElementById('step1-num');
    const step1Badge = document.getElementById('step1-badge');
    const step1Offline = document.getElementById('step1-body-offline');
    const step1DoneNote = document.getElementById('step1-done-note');

    step1Card.classList.toggle('is-done', isConnected);
    step1Num.textContent = isConnected ? '✓' : '1';
    document.getElementById('step1-title').textContent = L.onbStep1Title;
    step1Badge.className = isConnected ? 'badge badge-green' : 'badge badge-amber';
    step1Badge.textContent = isConnected ? L.onbStep1DoneBadge : L.onbStep1PendingBadge;
    step1Offline.classList.toggle('hidden', isConnected);
    step1DoneNote.classList.toggle('hidden', !isConnected);
    step1DoneNote.textContent = L.onbStep1DoneNote
      .replace('{version}', ver)
      .replace('{port}', String(bridgePort));
    document.getElementById('step1-desc').textContent = L.onbStep1Desc;
    document.getElementById('step1-why-local-title').textContent = L.onbWhyLocalTitle;
    document.getElementById('step1-why-local-body').textContent = L.onbWhyLocalBody;
    document.getElementById('btn-onb-copy').textContent = L.btnCopyCmd;
    document.getElementById('step1-status').textContent = L.onbStep2Waiting.replace('{port}', String(bridgePort));
    document.getElementById('btn-check-now').textContent = L.onbCheckAgain;

    // Step 2: One-Click Install to AI Clients
    const step2Card = document.getElementById('step2-card');
    const step2Badge = document.getElementById('step2-badge');
    const mcpBtn = document.getElementById('btn-open-mcp-setup');
    step2Card.classList.toggle('is-active', isConnected);
    document.getElementById('step2-title').textContent = L.onbAgentStepTitle;
    step2Badge.className = isConnected ? 'badge badge-green' : 'badge badge-slate';
    step2Badge.textContent = isConnected ? L.onbAgentStepNextBadge : L.onbAgentStepWaitBadge;
    document.getElementById('step2-desc').textContent = L.onbAgentStepDesc;
    mcpBtn.textContent = L.onbAgentStepBtn;
    mcpBtn.disabled = !isConnected;
    document.getElementById('step2-note').textContent = isConnected
      ? L.onbAgentStepRestartTip
      : L.onbAgentStepOfflineTip;

    // Step 3: Try Your First Prompt
    document.getElementById('step3-title').textContent = L.onbTryStepTitle;
    document.getElementById('step3-desc').textContent = L.onbTryStepDesc;
    document.getElementById('prompt1-tag').textContent = L.onbPrompt1Tag;
    document.getElementById('prompt1-text').textContent = L.onbPrompt1Text;
    document.getElementById('prompt1-hint').textContent = L.onbPrompt1Hint;
    document.getElementById('btn-copy-prompt-1').textContent = L.onbBtnCopyPrompt;

    document.getElementById('prompt2-tag').textContent = L.onbPrompt2Tag;
    document.getElementById('prompt2-text').textContent = L.onbPrompt2Text;
    document.getElementById('prompt2-hint').textContent = L.onbPrompt2Hint;
    document.getElementById('btn-copy-prompt-2').textContent = L.onbBtnCopyPrompt;

    // Footer Tips Bar
    document.getElementById('tip-pin-title').textContent = L.onbTipPinTitle;
    document.getElementById('tip-pin-desc').textContent = L.onbTipPinDesc;
    document.getElementById('tip-protect-title').textContent = L.onbTipProtectTitle;
    document.getElementById('tip-protect-desc').textContent = L.onbTipProtectDesc;
    const backBtn = document.getElementById('btn-back-console');
    backBtn.textContent = L.onbBackConsole;
    backBtn.classList.toggle('hidden', !isConnected);
  }

  async function probeAndUpdate() {
    const health = await sendMsg({ action: 'probeBridge' });
    if (health && health.ok) {
      detectedHealth = health;
      if (typeof health.port === 'number') bridgePort = health.port;
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      renderText();
      return true;
    }
    detectedHealth = null;
    renderText();
    return false;
  }

  async function init() {
    const state = await sendMsg({ action: 'getState' });
    if (state && state.settings) {
      currentLang = I18N.resolveLang(state.settings.lang);
      bridgePort = state.settings.port || 19384;
    }
    renderText();
    const ok = await probeAndUpdate();
    if (!ok) {
      pollTimer = setInterval(() => {
        void probeAndUpdate();
      }, 2500);
    }
  }

  document.getElementById('btn-switch-lang').addEventListener('click', async () => {
    currentLang = currentLang === 'zh-CN' ? 'en' : 'zh-CN';
    await sendMsg({ action: 'setSettings', patch: { lang: currentLang }, reconnect: false });
    renderText();
  });

  document.getElementById('btn-onb-copy').addEventListener('click', async () => {
    await navigator.clipboard.writeText('npx -y @aquelity/airbrowse@latest start').catch(() => {});
    const L = I18N.getDict(currentLang);
    flashCopied(document.getElementById('btn-onb-copy'), L.btnCopyCmd, L.btnCopied);
  });

  document.getElementById('btn-check-now').addEventListener('click', async () => {
    const btn = document.getElementById('btn-check-now');
    btn.disabled = true;
    try {
      await sendMsg({ action: 'reconnect' });
      await probeAndUpdate();
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-open-mcp-setup').addEventListener('click', async () => {
    await sendMsg({ action: 'openConsole', tab: 'mcp' });
  });

  document.getElementById('btn-copy-prompt-1').addEventListener('click', async () => {
    const L = I18N.getDict(currentLang);
    await navigator.clipboard.writeText(L.onbPrompt1Text).catch(() => {});
    flashCopied(document.getElementById('btn-copy-prompt-1'), L.onbBtnCopyPrompt, L.btnCopied);
  });

  document.getElementById('btn-copy-prompt-2').addEventListener('click', async () => {
    const L = I18N.getDict(currentLang);
    await navigator.clipboard.writeText(L.onbPrompt2Text).catch(() => {});
    flashCopied(document.getElementById('btn-copy-prompt-2'), L.onbBtnCopyPrompt, L.btnCopied);
  });

  document.getElementById('btn-back-console').addEventListener('click', async () => {
    await sendMsg({ action: 'openConsole' });
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'bridgeStateChanged' && msg.connected) {
      void probeAndUpdate();
    }
  });

  void init();
})();
