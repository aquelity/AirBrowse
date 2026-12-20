export function buildScriptBootstrap(params: {
  safeVersion: string;
  safeReleaseNotesJson?: string;
  autoShowWhatsNew?: boolean;
}): string {
  const { safeVersion, safeReleaseNotesJson = 'null', autoShowWhatsNew = false } = params;
  return `    const UPDATE_DISMISS_KEY = 'airbrowse_dismissed_update_version';
    const LAST_SEEN_VERSION_KEY = 'airbrowse_last_seen_version';
    const CURRENT_APP_VERSION = '${safeVersion}';
    const RELEASE_NOTES = ${safeReleaseNotesJson};
    const AUTO_SHOW_WHATS_NEW = ${autoShowWhatsNew ? 'true' : 'false'};
    let updateState = { checking: false, upgrading: false, progress: 0, upgradedTo: null, info: null };
    let upgradeProgressTimer = null;

    function stopUpgradeProgressTimer() {
      if (upgradeProgressTimer) {
        clearInterval(upgradeProgressTimer);
        upgradeProgressTimer = null;
      }
    }

    function startUpgradeProgressTimer() {
      stopUpgradeProgressTimer();
      updateState.progress = 12;
      renderUpdateUi();
      upgradeProgressTimer = setInterval(() => {
        if (!updateState.upgrading) {
          stopUpgradeProgressTimer();
          return;
        }
        const cur = updateState.progress || 0;
        const step = cur < 45 ? 7 : cur < 72 ? 4 : cur < 86 ? 2 : 0.8;
        updateState.progress = Math.min(92, Math.round((cur + step) * 10) / 10);
        renderUpdateUi();
      }, 650);
    }

    function formatReleaseItemHtml(raw) {
      const text = String(raw || '').trim();
      const cnMatch = text.match(/^(【[^】]+】)\\s*(.*)$/);
      if (cnMatch) {
        return '<span class="whats-new-tag">' + esc(cnMatch[1]) + '</span>' + esc(cnMatch[2]);
      }
      const enMatch = text.match(/^(\\[[^\\]]+\\])\\s*(.*)$/);
      if (enMatch) {
        return '<span class="whats-new-tag">' + esc(enMatch[1]) + '</span>' + esc(enMatch[2]);
      }
      return esc(text);
    }

    function getActiveReleaseItems() {
      if (!RELEASE_NOTES) return [];
      const primary = lang === 'zh-CN' ? RELEASE_NOTES.zh : RELEASE_NOTES.en;
      const fallback = lang === 'zh-CN' ? RELEASE_NOTES.en : RELEASE_NOTES.zh;
      if (Array.isArray(primary) && primary.length > 0) return primary;
      if (Array.isArray(fallback) && fallback.length > 0) return fallback;
      return [];
    }

    function renderWhatsNewUi() {
      const L = t();
      const items = getActiveReleaseItems();
      const aboutOpenBtn = document.getElementById('btn-about-whats-new');
      if (aboutOpenBtn) {
        aboutOpenBtn.textContent = L.whatsNewBtnOpen;
        if (items.length > 0) aboutOpenBtn.classList.remove('hidden');
        else aboutOpenBtn.classList.add('hidden');
      }
      const titleEl = document.getElementById('whats-new-title');
      const subEl = document.getElementById('whats-new-sub');
      const verBadge = document.getElementById('whats-new-ver-badge');
      const listEl = document.getElementById('whats-new-list');
      const closeBtn = document.getElementById('btn-close-whats-new');
      if (!titleEl || !listEl || !closeBtn) return;

      titleEl.textContent = L.whatsNewTitle;
      if (subEl) subEl.textContent = L.whatsNewSub;
      if (verBadge) verBadge.textContent = 'v' + ((RELEASE_NOTES && RELEASE_NOTES.version) || CURRENT_APP_VERSION);
      closeBtn.textContent = L.whatsNewBtnClose;
      listEl.innerHTML = items.map((item) => '<li class="whats-new-item">' + formatReleaseItemHtml(item) + '</li>').join('');
    }

    function openWhatsNewModal() {
      if (getActiveReleaseItems().length === 0) return;
      renderWhatsNewUi();
      const modal = document.getElementById('whats-new-modal');
      if (modal) modal.classList.remove('hidden');
    }

    function markWhatsNewSeen() {
      try { localStorage.setItem(LAST_SEEN_VERSION_KEY, CURRENT_APP_VERSION); } catch (_) {}
      api('/api/ui/whats-new-seen', {
        method: 'POST',
        body: JSON.stringify({ version: CURRENT_APP_VERSION }),
      }).catch(() => {});
    }

    function closeWhatsNewModal() {
      const modal = document.getElementById('whats-new-modal');
      if (modal) modal.classList.add('hidden');
      markWhatsNewSeen();
    }

    function maybeShowWhatsNewOnStartup() {
      const items = getActiveReleaseItems();
      const params = new URLSearchParams(window.location.search || '');
      if (params.get('whatsNew') === '1' && items.length > 0) {
        openWhatsNewModal();
        return;
      }
      let lastSeen = '';
      try { lastSeen = localStorage.getItem(LAST_SEEN_VERSION_KEY) || ''; } catch (_) {}
      if (lastSeen === CURRENT_APP_VERSION) return;
      if (AUTO_SHOW_WHATS_NEW && items.length > 0) {
        openWhatsNewModal();
        return;
      }
      if (lastSeen && lastSeen !== CURRENT_APP_VERSION && items.length > 0) {
        openWhatsNewModal();
      } else if (!lastSeen && !AUTO_SHOW_WHATS_NEW) {
        try { localStorage.setItem(LAST_SEEN_VERSION_KEY, CURRENT_APP_VERSION); } catch (_) {}
      }
    }

    function renderUpdateUi() {
      const L = t();
      const banner = document.getElementById('update-banner');
      const bannerProgress = document.getElementById('update-banner-progress');
      const bannerTitle = document.getElementById('lbl-update-banner-title');
      const bannerDesc = document.getElementById('lbl-update-banner-desc');
      const bannerUpgradeBtn = document.getElementById('btn-banner-upgrade');
      const bannerDismissBtn = document.getElementById('btn-dismiss-update-banner');
      const aboutBtn = document.getElementById('btn-about-upgrade');
      const aboutStatus = document.getElementById('about-update-status');
      if (!banner || !aboutBtn || !aboutStatus) return;

      const info = updateState.info;
      const latest = info && info.latestVersion ? info.latestVersion : '';
      const current = info && info.currentVersion ? info.currentVersion : CURRENT_APP_VERSION;
      const hasUpdate = Boolean(info && info.hasUpdate && latest && updateState.upgradedTo !== latest);
      let dismissedVer = '';
      try { dismissedVer = localStorage.getItem(UPDATE_DISMISS_KEY) || ''; } catch (_) {}

      bannerDismissBtn.textContent = L.updateBtnDismiss;
      bannerDismissBtn.disabled = updateState.upgrading;
      if ((hasUpdate && dismissedVer !== latest) || updateState.upgrading) {
        banner.classList.remove('hidden');
        banner.classList.toggle('is-upgrading', updateState.upgrading);
        if (bannerProgress) {
          bannerProgress.style.width = (updateState.upgrading ? Math.max(0, Math.min(100, updateState.progress)) : 0) + '%';
        }
        const displayLatest = latest || CURRENT_APP_VERSION;
        bannerTitle.textContent = L.updateBannerTitle.replace('{latest}', displayLatest);
        bannerDesc.textContent = updateState.upgrading
          ? L.updateBannerUpgradingDesc.replace('{latest}', displayLatest).replace('{pct}', String(Math.round(updateState.progress || 0)))
          : L.updateBannerDesc.replace('{current}', current).replace('{latest}', displayLatest);
        bannerUpgradeBtn.textContent = updateState.upgrading ? L.updateBtnUpgrading : L.updateBtnNow;
        bannerUpgradeBtn.disabled = updateState.upgrading;
      } else {
        banner.classList.add('hidden');
        banner.classList.remove('is-upgrading');
        if (bannerProgress) bannerProgress.style.width = '0%';
      }

      aboutStatus.classList.remove('is-new', 'is-ok');
      if (updateState.upgradedTo) {
        aboutStatus.textContent = L.updateStatusDone.replace('{latest}', updateState.upgradedTo);
        aboutStatus.classList.add('is-ok');
        aboutStatus.classList.remove('hidden');
      } else if (hasUpdate) {
        aboutStatus.textContent = L.updateStatusNew.replace('{latest}', latest);
        aboutStatus.classList.add('is-new');
        aboutStatus.classList.remove('hidden');
      } else if (info && info.status === 'up_to_date') {
        aboutStatus.textContent = L.updateStatusLatest;
        aboutStatus.classList.add('is-ok');
        aboutStatus.classList.remove('hidden');
      } else {
        aboutStatus.classList.add('hidden');
      }

      if (updateState.upgrading) {
        aboutBtn.textContent = L.updateBtnUpgrading;
        aboutBtn.disabled = true;
        aboutBtn.classList.add('btn-primary');
      } else if (updateState.checking) {
        aboutBtn.textContent = L.updateBtnChecking;
        aboutBtn.disabled = true;
        aboutBtn.classList.remove('btn-primary');
      } else if (hasUpdate) {
        aboutBtn.textContent = L.updateBtnUpgradeTo.replace('{latest}', latest);
        aboutBtn.disabled = false;
        aboutBtn.classList.add('btn-primary');
      } else {
        aboutBtn.textContent = L.updateBtnCheck;
        aboutBtn.disabled = false;
        aboutBtn.classList.remove('btn-primary');
      }
    }

    async function checkAppUpdates(force, notifyIfNone) {
      if (updateState.checking || updateState.upgrading) return null;
      updateState.checking = true;
      renderUpdateUi();
      try {
        const info = await api('/api/update/check' + (force ? '?force=1' : ''));
        updateState.info = info;
        if (notifyIfNone) {
          const L = t();
          if (info.hasUpdate && info.latestVersion) {
            showToast(L.updateBannerTitle.replace('{latest}', info.latestVersion), 'ok');
          } else if (info.status === 'up_to_date') {
            showToast(L.updateToastLatest.replace('{current}', info.currentVersion), 'ok');
          } else {
            showToast(L.updateToastUnavailable, 'warn');
          }
        }
        return info;
      } catch (_) {
        if (notifyIfNone) showToast(t().updateToastUnavailable, 'warn');
        return null;
      } finally {
        updateState.checking = false;
        renderUpdateUi();
      }
    }

    async function triggerAppUpgrade() {
      if (updateState.upgrading) return;
      updateState.upgrading = true;
      startUpgradeProgressTimer();
      try {
        const res = await api('/api/update/upgrade', { method: 'POST', body: '{}' });
        stopUpgradeProgressTimer();
        if (res && res.ok) {
          updateState.progress = 100;
          renderUpdateUi();
          await new Promise((r) => setTimeout(r, 420));
          const targetVer = (updateState.info && updateState.info.latestVersion) || 'latest';
          updateState.upgradedTo = targetVer;
          showToast(t().updateToastSuccess, 'ok');
        } else {
          updateState.progress = 0;
          const cmd = (res && res.command) || 'npm install -g @aquelity/airbrowse@latest';
          showToast(t().updateToastFail.replace('{cmd}', cmd), 'warn');
        }
      } catch (err) {
        stopUpgradeProgressTimer();
        updateState.progress = 0;
        const cmd = (updateState.info && updateState.info.upgradeCommand) || 'npm install -g @aquelity/airbrowse@latest';
        showToast(t().updateToastFail.replace('{cmd}', cmd), 'warn');
      } finally {
        stopUpgradeProgressTimer();
        updateState.upgrading = false;
        updateState.progress = 0;
        renderUpdateUi();
      }
    }

    document.getElementById('btn-dismiss-update-banner').onclick = () => {
      const latest = updateState.info && updateState.info.latestVersion;
      if (latest) {
        try { localStorage.setItem(UPDATE_DISMISS_KEY, latest); } catch (_) {}
      }
      renderUpdateUi();
    };
    document.getElementById('btn-banner-upgrade').onclick = () => triggerAppUpgrade();
    const btnAboutWhatsNew = document.getElementById('btn-about-whats-new');
    if (btnAboutWhatsNew) btnAboutWhatsNew.onclick = () => openWhatsNewModal();
    const btnCloseWhatsNew = document.getElementById('btn-close-whats-new');
    if (btnCloseWhatsNew) btnCloseWhatsNew.onclick = () => closeWhatsNewModal();
    const whatsNewOverlay = document.getElementById('whats-new-modal');
    if (whatsNewOverlay) {
      whatsNewOverlay.onclick = (e) => { if (e.target === whatsNewOverlay) closeWhatsNewModal(); };
    }
    document.getElementById('btn-about-upgrade').onclick = async () => {
      const info = updateState.info;
      if (info && info.hasUpdate && info.latestVersion && updateState.upgradedTo !== info.latestVersion) {
        await triggerAppUpgrade();
      } else {
        await checkAppUpdates(true, true);
      }
    };

    document.getElementById('btn-fb-submit').onclick = () => submitFeedback();
    applyStaticLabels();
    renderAboutAndProducts();
    const initialTabParam = new URLSearchParams(window.location.search || '').get('tab');
    if (initialTabParam && ['dashboard', 'settings', 'mcp', 'guide', 'system'].includes(initialTabParam)) {
      switchTab(initialTabParam);
    }
    maybeShowWhatsNewOnStartup();
    Promise.all([loadStatsData(false), loadConfigData(true), loadAgentsStatus(), loadExtensionStatus()])
      .then(() => {
        if (latestStats && latestStats.totalCalls === 0) renderDashboard(false);
      })
      .catch((err) => showToast(err.message, 'warn'));
    checkAppUpdates(false, false);
    loadMoreProducts(lang);
    window.addEventListener('resize', () => fitHeroTokenSize());
    if ('ResizeObserver' in window) {
      const chartResize=new ResizeObserver(items=>{
        if(!latestStats)return;
        for(const item of items){
          if(!item.contentRect.width) continue;
          if(item.target.id==='trend-svg-host')renderTrendChart();
          else if(!latestEnv || latestEnv.decisionEnabled!==false)renderDistillDistributionChart(latestStats);
        }
      });
      for(const id of ['trend-svg-host','distill-svg-host']) chartResize.observe(document.getElementById(id));
    }
    if (typeof EventSource !== 'undefined') {
      try { new EventSource('/api/events?token=' + encodeURIComponent(TOKEN)); } catch (_) {}
    }
    document.addEventListener('visibilitychange', () => {
      if (isServerStopped) return;
      if (document.visibilityState === 'visible' && activeTab === 'dashboard') {
        loadStatsData(true).catch(() => {});
      }
    });
    setInterval(() => {
      if (isServerStopped || document.visibilityState !== 'visible') return;
      if (activeTab === 'dashboard') loadStatsData(true).catch(() => {});
      if (activeTab === 'settings') {
        loadConfigData(false).catch(() => {});
        loadExtensionStatus().catch(() => {});
      }
    }, 4000);
`;
}
