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

  function renderText() {
    const L = I18N.getDict(currentLang);
    const isConnected = Boolean(detectedHealth && detectedHealth.ok);
    const ver = (detectedHealth && detectedHealth.version) || '1.0.0';
    document.documentElement.lang = currentLang;

    document.getElementById('onb-local-badge').textContent = L.onbBadgeLocal;
    document.getElementById('btn-github-link').textContent = L.onbGithubLink;
    document.getElementById('btn-exist-github').textContent = L.onbGithubLink;
    document.getElementById('btn-switch-lang').textContent = L.onbSwitchLang;

    // Always-visible Product Overview Hero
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
    document.getElementById('val1-title').textContent = L.onbValue1Title;
    document.getElementById('val1-desc').textContent = L.onbValue1Desc;
    document.getElementById('val2-title').textContent = L.onbValue2Title;
    document.getElementById('val2-desc').textContent = L.onbValue2Desc;
    document.getElementById('val3-title').textContent = L.onbValue3Title;
    document.getElementById('val3-desc').textContent = L.onbValue3Desc;
    document.getElementById('step1-title').textContent = L.onbStep1Title;
    document.getElementById('step1-desc').textContent = L.onbStep1Desc;
    document.getElementById('btn-onb-copy').textContent = L.btnCopyCmd;
    document.getElementById('step2-title').textContent = L.onbStep2Title;
    document.getElementById('step2-status').textContent = L.onbStep2Waiting.replace('{port}', String(bridgePort));
    document.getElementById('btn-check-now').textContent = L.onbCheckAgain;
    document.getElementById('step3-title').textContent = L.onbStep3Title;
    document.getElementById('step3-desc').textContent = L.onbStep3Desc;

    // Branch B (Connected Usage Guide)
    document.getElementById('quick1-title').textContent = L.onbQuick1Title;
    document.getElementById('quick1-desc').textContent = L.onbQuick1Desc;
    document.getElementById('quick2-title').textContent = L.onbQuick2Title;
    document.getElementById('quick2-desc').textContent = L.onbQuick2Desc;
    document.getElementById('btn-back-console').textContent = L.onbBackConsole;
  }

  function showBranch(isConnected) {
    document.getElementById('steps-disconnected').classList.toggle('hidden', isConnected);
    document.getElementById('steps-connected').classList.toggle('hidden', !isConnected);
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
      showBranch(true);
      return true;
    }
    detectedHealth = null;
    renderText();
    showBranch(false);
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
    const btn = document.getElementById('btn-onb-copy');
    const L = I18N.getDict(currentLang);
    btn.textContent = L.btnCopied;
    btn.classList.add('btn-copied');
    setTimeout(() => {
      btn.textContent = L.btnCopyCmd;
      btn.classList.remove('btn-copied');
    }, 1800);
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
