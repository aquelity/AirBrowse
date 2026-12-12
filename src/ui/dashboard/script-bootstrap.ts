export function buildScriptBootstrap(params: { safeVersion: string }): string {
  const { safeVersion } = params;
  return `    const UPDATE_DISMISS_KEY = 'airbrowse_dismissed_update_version';
    let updateState = { checking: false, upgrading: false, upgradedTo: null, info: null };

    function renderUpdateUi() {
      const L = t();
      const banner = document.getElementById('update-banner');
      const bannerTitle = document.getElementById('lbl-update-banner-title');
      const bannerDesc = document.getElementById('lbl-update-banner-desc');
      const bannerUpgradeBtn = document.getElementById('btn-banner-upgrade');
      const bannerDismissBtn = document.getElementById('btn-dismiss-update-banner');
      const aboutBtn = document.getElementById('btn-about-upgrade');
      const aboutStatus = document.getElementById('about-update-status');
      if (!banner || !aboutBtn || !aboutStatus) return;

      const info = updateState.info;
      const latest = info && info.latestVersion ? info.latestVersion : '';
      const current = info && info.currentVersion ? info.currentVersion : '${safeVersion}';
      const hasUpdate = Boolean(info && info.hasUpdate && latest && updateState.upgradedTo !== latest);
      let dismissedVer = '';
      try { dismissedVer = localStorage.getItem(UPDATE_DISMISS_KEY) || ''; } catch (_) {}

      bannerDismissBtn.textContent = L.updateBtnDismiss;
      if (hasUpdate && dismissedVer !== latest) {
        banner.classList.remove('hidden');
        bannerTitle.textContent = L.updateBannerTitle.replace('{latest}', latest);
        bannerDesc.textContent = L.updateBannerDesc.replace('{current}', current).replace('{latest}', latest);
        bannerUpgradeBtn.textContent = updateState.upgrading ? L.updateBtnUpgrading : L.updateBtnNow;
        bannerUpgradeBtn.disabled = updateState.upgrading;
      } else {
        banner.classList.add('hidden');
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
      renderUpdateUi();
      try {
        const res = await api('/api/update/upgrade', { method: 'POST', body: '{}' });
        if (res && res.ok) {
          const targetVer = (updateState.info && updateState.info.latestVersion) || 'latest';
          updateState.upgradedTo = targetVer;
          showToast(t().updateToastSuccess, 'ok');
        } else {
          const cmd = (res && res.command) || 'npm install -g @aquelity/airbrowse@latest';
          showToast(t().updateToastFail.replace('{cmd}', cmd), 'warn');
        }
      } catch (err) {
        const cmd = (updateState.info && updateState.info.upgradeCommand) || 'npm install -g @aquelity/airbrowse@latest';
        showToast(t().updateToastFail.replace('{cmd}', cmd), 'warn');
      } finally {
        updateState.upgrading = false;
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
    Promise.all([loadStatsData(false), loadConfigData(true)]).catch((err) => showToast(err.message, 'warn'));
    checkAppUpdates(false, false);
    loadMoreProducts(lang);
    window.addEventListener('resize', () => fitHeroTokenSize());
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
      if (activeTab === 'settings') loadConfigData(false).catch(() => {});
    }, 4000);`;
}
