export function buildScriptViews(params: {
  safeProductsJson: string;
  safeLinksJson: string;
  safeVersion: string;
  safeNodeVersion: string;
}): string {
  const { safeProductsJson, safeLinksJson, safeVersion, safeNodeVersion } = params;
  return `    const MORE_PRODUCTS = ${safeProductsJson};
    const ABOUT_LINKS = ${safeLinksJson};
    let fbConfig = null;
    let fbConfigLocale = '';
    let fbRequestId = '';
    function newClientUuid() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
    }
    async function loadFeedbackConfig(force = false) {
      const isZh = lang === 'zh-CN';
      const locale = isZh ? 'zh-CN' : 'en-US';
      document.getElementById('fb-title').textContent = isZh ? '问题反馈与建议' : 'Feedback & Suggestions';
      document.getElementById('fb-desc').textContent = isZh
        ? '遇到 Bug、页面兼容问题或有功能建议？直接在这里提交，无需跳转网页'
        : 'Spotted a bug, site compatibility issue, or feature idea? Send it directly here';
      document.getElementById('fb-cat-label').textContent = isZh ? '反馈分类' : 'Category';
      document.getElementById('fb-msg-label').textContent = isZh ? '留言内容' : 'Message';
      document.getElementById('fb-message').placeholder = isZh
        ? '请描述你遇到的问题、站点或改进建议...'
        : 'Describe the issue, website, or suggestion...';
      document.getElementById('fb-contact-label').textContent = isZh ? '联系方式（可选）' : 'Contact (Optional)';
      document.getElementById('btn-fb-submit').textContent = isZh ? '提交反馈' : 'Send Feedback';
      if (!force && fbConfig && fbConfigLocale === locale) return;
      try {
        const cfg = await api('/api/feedback/config?locale=' + locale);
        fbConfig = cfg;
        fbConfigLocale = locale;
        const cats = Array.isArray(cfg.categories) ? cfg.categories : [];
        const catWrap = document.getElementById('fb-cat-wrap');
        const catSel = document.getElementById('fb-category');
        if (cats.length > 0) {
          catSel.innerHTML = cats.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.label || c.name || c.id) + '</option>').join('');
          catWrap.classList.remove('hidden');
        } else {
          catWrap.classList.add('hidden');
        }
        const fields = Array.isArray(cfg.fields) ? cfg.fields : [];
        const contactField = fields.find((f) => f && f.enabled !== false && (f.key === 'contact' || f.key === 'email'));
        const contactWrap = document.getElementById('fb-contact-wrap');
        if (contactField) {
          contactWrap.dataset.fieldKey = contactField.key;
          document.getElementById('fb-contact-label').textContent = contactField.label || (isZh ? '联系方式（可选）' : 'Contact (Optional)');
          contactWrap.classList.remove('hidden');
        } else {
          contactWrap.classList.add('hidden');
        }
      } catch (_) {
        fbConfig = null;
      }
    }
    async function submitFeedback() {
      const isZh = lang === 'zh-CN';
      const locale = isZh ? 'zh-CN' : 'en-US';
      const msgEl = document.getElementById('fb-message');
      const statusEl = document.getElementById('fb-status');
      const btn = document.getElementById('btn-fb-submit');
      const message = (msgEl.value || '').trim();
      if (!message) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = isZh ? '请先填写留言内容' : 'Please enter your message first';
        statusEl.classList.remove('hidden');
        return;
      }
      if (!fbConfig) await loadFeedbackConfig(true);
      if (!fbConfig) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = isZh ? '暂时无法连接反馈服务，请检查网络后重试' : 'Unable to reach feedback service; please retry';
        statusEl.classList.remove('hidden');
        return;
      }
      if (!fbRequestId) fbRequestId = newClientUuid();
      const fieldsPayload = { message };
      const catWrap = document.getElementById('fb-cat-wrap');
      if (!catWrap.classList.contains('hidden')) {
        const catVal = document.getElementById('fb-category').value;
        if (catVal) fieldsPayload.category_id = catVal;
      }
      const contactWrap = document.getElementById('fb-contact-wrap');
      const contactKey = contactWrap.dataset.fieldKey;
      const contactVal = (document.getElementById('fb-contact').value || '').trim();
      if (!contactWrap.classList.contains('hidden') && contactKey && contactVal) {
        fieldsPayload[contactKey] = contactVal;
      }
      btn.disabled = true;
      btn.textContent = isZh ? '提交中...' : 'Sending...';
      statusEl.classList.add('hidden');
      try {
        const res = await fetch('/api/feedback/submit', {
          method: 'POST',
          headers: { 'X-AirBrowse-Token': TOKEN, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schema_version: fbConfig.schema_version,
            security_revision: fbConfig.security && fbConfig.security.security_revision,
            client_request_id: fbRequestId,
            fields: fieldsPayload,
            locale,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 201 || (res.status === 200 && data && data.replayed)) {
          msgEl.value = '';
          document.getElementById('fb-contact').value = '';
          fbRequestId = '';
          statusEl.className = 'badge badge-green';
          statusEl.textContent = isZh ? '提交成功，感谢你的反馈' : 'Feedback submitted — thank you';
          statusEl.classList.remove('hidden');
        } else if (res.status === 409) {
          const code = String(data.code || data.error || '');
          if (code.includes('IDEMPOTENCY_CONFLICT')) {
            fbRequestId = newClientUuid();
            statusEl.textContent = isZh ? '请求标识已刷新，请再次点击提交' : 'Request ID refreshed; please click Send again';
          } else {
            await loadFeedbackConfig(true);
            statusEl.textContent = isZh ? '表单配置已更新，请核对分类后重新提交' : 'Form updated; please check category and retry';
          }
          statusEl.className = 'badge badge-amber';
          statusEl.classList.remove('hidden');
        } else if (res.status === 429) {
          const waitSec = data.retryAfter ? (' (' + data.retryAfter + 's)') : '';
          statusEl.className = 'badge badge-amber';
          statusEl.textContent = isZh ? ('提交过于频繁，请稍后再试' + waitSec) : ('Too many requests; please retry later' + waitSec);
          statusEl.classList.remove('hidden');
        } else {
          statusEl.className = 'badge badge-amber';
          statusEl.textContent = data.message || data.error || (isZh ? '提交失败，请稍后重试' : 'Submission failed; please retry');
          statusEl.classList.remove('hidden');
        }
      } catch (_) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = isZh ? '网络异常，已保留你的输入，请重试' : 'Network error; your input was kept, please retry';
        statusEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = isZh ? '提交反馈' : 'Send Feedback';
      }
    }
    function renderAboutAndProducts() {
      const isZh = lang === 'zh-CN';
      const sloganEl = document.getElementById('about-slogan');
      const infoEl = document.getElementById('about-info-list');
      const socialEl = document.getElementById('about-social-row');
      const starBtn = document.getElementById('about-star-btn');
      const closeStarBtn = document.getElementById('btn-close-star');
      const mpTitle = document.getElementById('more-products-title');
      const mpDesc = document.getElementById('more-products-desc');
      const mpAll = document.getElementById('more-products-all-link');
      const mpGrid = document.getElementById('more-products-grid');
      if (!infoEl || !mpGrid) return;
      sloganEl.textContent = isZh
        ? '让更多人愿意尝试、能够驾驭并持续受益于AI'
        : 'Helping more people try AI, learn to harness it, and get lasting value from it.';
      if (starBtn) {
        starBtn.textContent = isZh ? '⭐ 前往 GitHub 点 Star' : '⭐ Star on GitHub';
        starBtn.href = ABOUT_LINKS.githubRepo || 'https://github.com/aquelity/AirBrowse';
      }
      if (closeStarBtn) {
        closeStarBtn.title = isZh ? '关闭' : 'Dismiss';
        closeStarBtn.setAttribute('aria-label', isZh ? '关闭' : 'Dismiss');
      }
      syncFloatingStarVisibility();
      const siteUrl = isZh ? ABOUT_LINKS.zhSite : ABOUT_LINKS.enSite;
      const siteLabel = isZh ? '淡泊湖科技 ↗' : 'Aquelity ↗';
      const infoRows = [];
      if (siteUrl) infoRows.push([isZh ? '企业官网' : 'Website', '<a href="' + siteUrl + '" target="_blank" rel="noopener noreferrer">' + siteLabel + '</a>']);
      if (ABOUT_LINKS.githubOrg) infoRows.push([isZh ? 'GitHub 组织' : 'GitHub Organization', '<a href="' + ABOUT_LINKS.githubOrg + '" target="_blank" rel="noopener noreferrer" class="mono">' + ABOUT_LINKS.githubOrg.replace('https://', '') + ' ↗</a>']);
      if (ABOUT_LINKS.githubRepo) infoRows.push([isZh ? '项目仓库' : 'Project Repository', '<a href="' + ABOUT_LINKS.githubRepo + '" target="_blank" rel="noopener noreferrer" class="mono">' + ABOUT_LINKS.githubRepo.replace('https://', '') + ' ↗</a>']);
      infoRows.push(
        [isZh ? '可视化控制台版本' : 'Console Version', '<span class="mono">v${safeVersion}</span>'],
        [isZh ? 'AirBrowse 服务版本' : 'AirBrowse Server Version', '<span class="mono">v${safeVersion}</span>'],
        [isZh ? 'Node.js 运行时' : 'Node.js Runtime', '<span class="mono">${safeNodeVersion}</span>'],
        [isZh ? 'License 许可证' : 'License', ABOUT_LINKS.githubRepo ? ('<a href="' + ABOUT_LINKS.githubRepo + '/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" class="mono">Apache-2.0 ↗</a>') : '<span class="mono">Apache-2.0</span>']
      );
      infoEl.innerHTML = infoRows.map((r) =>
        '<div class="about-info-row"><span class="about-info-k">' + r[0] + '</span><span class="about-info-v">' + r[1] + '</span></div>'
      ).join('');
      let socialHtml = '';
      if (ABOUT_LINKS.xUrl) {
        socialHtml +=
          '<a class="social-pill" href="' + ABOUT_LINKS.xUrl + '" target="_blank" rel="noopener noreferrer">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2H21.7l-7.55 8.63L23 22h-6.93l-5.43-7.1L4.43 22H.97l7.91-9.04L.39 2h7.1l4.91 6.49L18.244 2Zm-1.21 18h1.91L6.45 3.9H4.4L17.034 20Z"/></svg>' +
            '<span>X · @AquelityTech ↗</span>' +
          '</a>';
      }
      if (isZh) {
        socialHtml +=
          '<details class="social-qr">' +
            '<summary class="social-pill">微信公众号 · 淡泊湖科技</summary>' +
            '<div class="social-qr-card">' +
              '<img src="/assets/social/wechat-service-danbohu.jpg" alt="淡泊湖科技微信公众号" />' +
              '<strong>淡泊湖科技</strong>' +
              '<span>微信服务号</span>' +
            '</div>' +
          '</details>' +
          '<details class="social-qr">' +
            '<summary class="social-pill">微博 · 淡泊湖科技</summary>' +
            '<div class="social-qr-card">' +
              '<img src="/assets/social/weibo-danbohu.png" alt="淡泊湖科技微博" />' +
              '<strong>淡泊湖科技</strong>' +
              '<span>官方微博</span>' +
            '</div>' +
          '</details>';
      }
      socialEl.innerHTML = socialHtml;
      mpTitle.textContent = isZh ? '更多产品' : 'More Products';
      mpDesc.textContent = isZh
        ? '淡泊湖科技 / Aquelity 旗下核心产品与开源方法论'
        : 'Core products and open-source methodologies from Aquelity';
      mpAll.textContent = isZh ? '访问官网查看全部 ↗' : 'Explore all ↗';
      if (siteUrl) mpAll.href = siteUrl;
      const products = (remoteProductsByLang[lang] && remoteProductsByLang[lang].length > 0)
        ? remoteProductsByLang[lang]
        : (MORE_PRODUCTS[lang] || MORE_PRODUCTS.en);
      mpGrid.innerHTML = products.map((p) => {
        const safeName = esc(p.name || '');
        const initial = esc(String(p.name || '?').trim().charAt(0).toUpperCase() || '?');
        const safeUrl = (typeof p.url === 'string' && (p.url.startsWith('https://') || p.url.startsWith('http://'))) ? esc(p.url) : '#';
        const rawTags = Array.isArray(p.tags) ? p.tags : (p.tag ? [p.tag] : []);
        const safeTagsHtml = rawTags.length > 0
          ? ('<div class="more-product-tags">' + rawTags.map((tg) => '<span class="more-product-tag">' + esc(tg) + '</span>').join('') + '</div>')
          : '';
        const safeDesc = p.desc ? ('<p class="more-product-desc" style="margin-top:6px;">' + esc(p.desc) + '</p>') : '';
        const cta = esc(p.ctaText || (isZh ? '立即体验' : 'Try Now'));
        const logoHtml = p.logoUrl
          ? ('<img class="more-product-logo" src="' + esc(p.logoUrl) + '" alt="' + safeName + '" referrerpolicy="no-referrer" onerror="window.__abLogoErr(this)" /><span class="more-product-logo-fallback" style="display:none;">' + initial + '</span>')
          : ('<span class="more-product-logo-fallback">' + initial + '</span>');
        return '<a class="more-product-card" href="' + safeUrl + '" target="_blank" rel="noopener noreferrer">' +
          '<div>' +
            '<div class="more-product-top"><div class="more-product-head-left">' + logoHtml + '<span class="more-product-name">' + safeName + '</span></div>' + safeTagsHtml + '</div>' +
            safeDesc +
          '</div>' +
          '<span class="more-product-link">' + cta + ' ↗</span>' +
        '</a>';
      }).join('');
    }

    window.__abLogoErr = function(img) {
      img.style.display = 'none';
      if (img.nextElementSibling) img.nextElementSibling.style.display = 'inline-flex';
    };
    const remoteProductsByLang = {};
    async function loadMoreProducts(targetLang) {
      const reqLang = targetLang || lang;
      try {
        const res = await api('/api/more-products?lang=' + encodeURIComponent(reqLang));
        if (res && Array.isArray(res.items) && res.items.length > 0) {
          remoteProductsByLang[reqLang] = res.items;
          if (reqLang === lang) renderAboutAndProducts();
        }
      } catch (_) {
        // Silent fallback to built-in product list
      }
    }

    const TUNE_KEYS = ['maxDistillTokens', 'maxCandidates', 'minConfidence', 'minMargin', 'defaultMaxSteps', 'decisionTimeoutMs', 'actionTimeoutMs'];

    function syncSliderTrack(rngEl) {
      const min = Number(rngEl.min);
      const max = Number(rngEl.max);
      const val = Number(rngEl.value);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      rngEl.style.setProperty('--pct', Math.max(0, Math.min(100, pct)).toFixed(1) + '%');
    }

    function populateSettingsForm(cfg) {
      serverConfig = cfg;
      observedRevision = cfg.revision;
      dirty = false;
      document.getElementById('cfg-dirty-badge').classList.add('hidden');
      const stickyBar = document.getElementById('cfg-sticky-bar');
      if (stickyBar) stickyBar.classList.add('hidden');
      document.getElementById('cfg-meta-path').textContent = '~/.airbrowse/config.json · Revision #' + cfg.revision;

      const decToggle = document.getElementById('inp-decision-enabled');
      if (decToggle) decToggle.checked = cfg.decisionEnabled !== false;
      selectProviderCard(cfg.provider, false);
      document.getElementById('inp-api-key').value = '';
      syncKeyActionButtons();
      syncDecisionUiState();
      document.getElementById('inp-model').value = cfg.model || '';
      document.getElementById('inp-base-url').value = cfg.baseUrl || '';
      document.getElementById('inp-channel').value = cfg.browser.channel || 'auto';
      document.getElementById('inp-profile-dir').value = cfg.browser.profileDir || '';
      document.getElementById('inp-cdp-url').value = cfg.browser.cdpUrl || '';
      document.getElementById('inp-proxy').value = '';
      const hasProxy = Boolean(cfg.network && cfg.network.proxyConfigured);
      document.getElementById('hint-proxy').textContent = hasProxy ? t().hintProxySaved : t().hintProxyEmpty;
      document.getElementById('btn-clear-proxy').classList.toggle('hidden', !hasProxy);
      document.getElementById('inp-headed').checked = !cfg.browser.headless;
      document.getElementById('inp-keep-open').checked = cfg.browser.keepOpenOnExit !== false;
      document.getElementById('inp-stats-enabled').checked = Boolean(cfg.ui.statsEnabled);
      document.getElementById('inp-record-domain').checked = Boolean(cfg.ui.recordDomain);
      if (cfg.ui && (cfg.ui.theme === 'dark' || cfg.ui.theme === 'light') && cfg.ui.theme !== theme) {
        theme = cfg.ui.theme;
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem('airbrowse_theme', theme); } catch (_) {}
        updateThemeButton();
      }
      const noticeEl = document.getElementById('console-notice');
      if (noticeEl) {
        let localDismissed = false;
        try { localDismissed = localStorage.getItem('airbrowse_console_notice_dismissed') === '1'; } catch (_) {}
        const dismissed = Boolean(cfg.ui && cfg.ui.dismissedConsoleNotice) || localDismissed;
        noticeEl.classList.toggle('hidden', dismissed);
      }
      const settingsNoticeEl = document.getElementById('settings-notice');
      if (settingsNoticeEl) {
        let localSettingsDismissed = false;
        try { localSettingsDismissed = localStorage.getItem('airbrowse_settings_notice_dismissed') === '1'; } catch (_) {}
        const dismissedSettings = Boolean(cfg.ui && cfg.ui.dismissedSettingsNotice) || localSettingsDismissed;
        settingsNoticeEl.classList.toggle('hidden', dismissedSettings);
      }
      const mcpKeyNoticeEl = document.getElementById('mcp-key-notice');
      if (mcpKeyNoticeEl) {
        const needKey = cfg.decisionEnabled !== false && !cfg.hasProviderKey;
        mcpKeyNoticeEl.classList.toggle('hidden', !needKey);
      }

      TUNE_KEYS.forEach((k) => {
        const val = cfg.tuning[k];
        document.getElementById('inp-' + k).value = val;
        const rng = document.getElementById('rng-' + k);
        if (rng) {
          rng.value = val;
          syncSliderTrack(rng);
        }
      });
      updateKeyHint();
    }

    function updateKeyHint() {
      if (!serverConfig) return;
      const L = t();
      const prov = getSelectedProvider();
      const mask = prov === 'google' ? serverConfig.keys.geminiApiKey : serverConfig.keys.jevApiKey;
      document.getElementById('hint-api-key').textContent = mask ? L.hintKeySaved(mask) : L.hintKeyEmpty;
      const inp = document.getElementById('inp-api-key');
      if (inp) {
        inp.placeholder = mask
          ? (lang === 'zh-CN' ? mask + '（已保存，留空保持不变）' : mask + ' (saved, leave blank to keep)')
          : (lang === 'zh-CN' ? '粘贴新的 API 密钥...' : 'Paste your API key...');
      }
    }

    function syncDecisionUiState() {
      const decToggle = document.getElementById('inp-decision-enabled');
      const enabled = !decToggle || decToggle.checked;
      const fieldsWrap = document.getElementById('provider-config-fields');
      if (fieldsWrap) {
        fieldsWrap.classList.toggle('is-disabled-block', !enabled);
        fieldsWrap.querySelectorAll('input, button').forEach((el) => { el.disabled = !enabled; });
      }
      document.querySelectorAll('[data-decision-only="1"]').forEach((field) => {
        field.classList.toggle('is-disabled-block', !enabled);
        field.querySelectorAll('input').forEach((el) => { el.disabled = !enabled; });
      });
    }

    function getSelectedProvider() {
      return document.getElementById('prov-system-one').classList.contains('selected') ? 'system-one' : 'google';
    }

    function selectProviderCard(prov, markDirty = true) {
      document.getElementById('prov-google').classList.toggle('selected', prov === 'google');
      document.getElementById('prov-system-one').classList.toggle('selected', prov === 'system-one');
      if (markDirty) {
        if (prov === 'google' && document.getElementById('inp-model').value === 'jev-latest') {
          document.getElementById('inp-model').value = 'gemini-decision-1';
          document.getElementById('inp-base-url').value = 'https://generativelanguage.googleapis.com';
        }
        if (prov === 'system-one' && document.getElementById('inp-model').value === 'gemini-decision-1') {
          document.getElementById('inp-model').value = 'jev-latest';
          document.getElementById('inp-base-url').value = 'https://api.typesafe.ai';
        }
        setDirty(true);
      }
      updateKeyHint();
    }

    function setDirty(flag) {
      dirty = flag;
      document.getElementById('cfg-dirty-badge').classList.toggle('hidden', !dirty);
      const stickyBar = document.getElementById('cfg-sticky-bar');
      if (stickyBar) stickyBar.classList.toggle('hidden', !dirty);
    }

    let lastLoadedWindow = null;
    let lastLoadedDecisionOn = null;
    async function loadStatsData(isAutoPoll = false) {
      const reqWindow = currentWindow;
      const data = await api('/api/stats?window=' + reqWindow + '&trendDays=30');
      if (reqWindow !== currentWindow) return;
      const s = data.summary;
      const decisionOn = !data.env || data.env.decisionEnabled !== false;
      const fp = [
        reqWindow,
        s ? s.totalCalls : 0,
        s ? s.totalSteps : 0,
        s ? s.totalSavedBytes : 0,
        s ? s.estimatedSavedMainTokens : 0,
        s ? s.avgDistillTokens : 0,
        decisionOn,
        data.env ? data.env.revision : 0,
      ].join(':');
      if (isAutoPoll && fp === lastStatsFingerprint) return;
      const shouldAnimate = lastLoadedWindow !== null && lastLoadedWindow === reqWindow && lastLoadedDecisionOn === decisionOn;
      lastLoadedWindow = reqWindow;
      lastLoadedDecisionOn = decisionOn;
      lastStatsFingerprint = fp;
      latestStats = s;
      latestSeries = data.dailySeries;
      latestRecentDistill = data.recentDistill || [];
      latestRecentTraces = data.recentTraces || [];
      latestEnv = data.env;
      renderDashboard(shouldAnimate);
    }

    async function loadConfigData(forcePopulate = false) {
      const data = await api('/api/config');
      if (!serverConfig || forcePopulate) {
        populateSettingsForm(data);
        return;
      }
      if (data.revision !== observedRevision) {
        observedRevision = data.revision;
        if (dirty) {
          showToast(t().toastExternalChange, 'warn', t().toastSyncBtn, () => populateSettingsForm(data));
        } else {
          populateSettingsForm(data);
        }
      }
    }

    function getRulesSnippetText() {
      if (lang === 'zh-CN') {
        return [
          '## Browser Automation Rules (AirBrowse)',
          '- 优先使用 AirBrowse MCP（\`browser_open\` / \`browser_run_steps\` / \`browser_read\`）执行网页操作与联调。',
          '- 多步表单填写或连续点击优先使用单次 \`browser_run_steps\` 批量编排，减少主模型往返轮次。',
          '- 仅在需要检查表单当前值或页面正文时按需调用 \`browser_read\`，不要反复拉取整页信息。',
        ].join('\\n');
      }
      return [
        '## Browser Automation Rules (AirBrowse)',
        '- Prefer AirBrowse MCP (\`browser_open\` / \`browser_run_steps\` / \`browser_read\`) for web automation and UI verification.',
        '- Batch multi-step form fills and clicks into a single \`browser_run_steps\` call to minimize LLM round-trips.',
        '- Call \`browser_read\` only when you need to inspect specific form values or page text.',
      ].join('\\n');
    }

    function renderRulesSnippet() {
      const el = document.getElementById('mcp-rules-code');
      if (el) el.textContent = getRulesSnippetText();
    }

    function renderAgentsList() {
      const host = document.getElementById('agent-install-list');
      if (!host) return;
      const L = t();
      host.innerHTML = (latestAgents || []).map((a) => {
        const mcpBadge = a.mcpInstalled
          ? '<span class="badge badge-green">' + L.agentStatusInstalled + '</span>'
          : '<span class="badge badge-slate">' + L.agentStatusNotInstalled + '</span>';
        const detectedBadge = a.detected && !a.mcpInstalled
          ? '<span class="badge badge-blue">' + L.agentStatusDetected + '</span>'
          : '';
        let rulesBadge = '';
        if (a.rulesSupported) {
          if (a.rulesStatus === 'current' || (!a.rulesStatus && a.rulesInstalled)) {
            rulesBadge = '<span class="badge badge-green">' + L.agentStatusRulesOn + '</span>';
          } else if (a.rulesStatus === 'outdated') {
            rulesBadge = '<span class="badge badge-amber">' + L.agentStatusRulesOutdated + '</span>';
          } else if (a.mcpInstalled) {
            rulesBadge = '<span class="badge badge-slate">' + L.agentStatusRulesMissing + '</span>';
          }
        }
        const pathText = a.rulesSupported && a.rulesPath
          ? (a.configPath + ' · ' + a.rulesPath)
          : a.configPath;
        const needsUpdate = a.mcpInstalled || a.rulesStatus === 'outdated';
        const btnLabel = needsUpdate ? L.agentBtnUpdate : L.agentBtnInstall;
        const btnClass = a.mcpInstalled && a.rulesStatus !== 'outdated' ? 'btn' : 'btn btn-primary';
        return '<div class="agent-row">' +
          '<div class="agent-info">' +
            '<div class="agent-name-row"><span>' + esc(a.name) + '</span>' + mcpBadge + detectedBadge + rulesBadge + '</div>' +
            '<div class="agent-path">' + esc(pathText) + '</div>' +
          '</div>' +
          '<div class="agent-actions">' +
            '<button class="' + btnClass + '" type="button" data-install-agent="' + esc(a.id) + '">' + btnLabel + '</button>' +
          '</div>' +
        '</div>';
      }).join('');
      host.querySelectorAll('[data-install-agent]').forEach((btn) => {
        btn.onclick = () => installAgent(btn.dataset.installAgent, btn);
      });
    }

    async function loadAgentsStatus() {
      try {
        const data = await api('/api/agents/status');
        latestAgents = data.agents || [];
        renderAgentsList();
      } catch (_) {}
    }

    let pendingInstallRequest = null;

    function showMcpKeyCheckModal(agentId, btnEl) {
      const modal = document.getElementById('mcp-key-check-modal');
      if (!modal) return;
      const L = t();
      pendingInstallRequest = { agentId, btnEl };
      document.getElementById('mcp-key-modal-title').textContent = L.mcpModalTitle;
      document.getElementById('mcp-key-modal-desc').textContent = L.mcpModalDesc;
      document.getElementById('btn-mcp-modal-config').textContent = L.mcpModalBtnConfig;
      document.getElementById('btn-mcp-modal-disable').textContent = L.mcpModalBtnDisable;
      document.getElementById('btn-mcp-modal-cancel').textContent = L.mcpModalBtnCancel;
      modal.classList.remove('hidden');
    }

    function hideMcpKeyCheckModal() {
      const modal = document.getElementById('mcp-key-check-modal');
      if (modal) modal.classList.add('hidden');
      pendingInstallRequest = null;
    }

    async function disableDecisionAndRefresh() {
      const updated = await api('/api/config', {
        method: 'POST',
        body: JSON.stringify({
          expectedRevision: observedRevision,
          patch: { decisionEnabled: false },
        }),
      });
      populateSettingsForm(updated);
      await loadStatsData(false);
      showToast(t().toastDecisionDisabled, 'ok');
      return updated;
    }

    async function installAgent(agentId, btnEl, skipKeyCheck = false) {
      if (!skipKeyCheck && serverConfig && serverConfig.decisionEnabled !== false && !serverConfig.hasProviderKey) {
        showMcpKeyCheckModal(agentId, btnEl);
        return;
      }
      const L = t();
      const statusEl = document.getElementById('agent-install-status');
      const includeRules = Boolean(document.getElementById('inp-include-rules') && document.getElementById('inp-include-rules').checked);
      const origLabel = btnEl.textContent;
      btnEl.disabled = true;
      btnEl.textContent = L.agentBtnInstalling;
      try {
        const data = await api('/api/agents/install', {
          method: 'POST',
          body: JSON.stringify({ agent: agentId, includeRules, lang }),
        });
        latestAgents = data.agents || latestAgents;
        renderAgentsList();
        const target = latestAgents.find((x) => x.id === agentId);
        const agentName = target ? target.name : agentId;
        const r = data.result;
        statusEl.className = 'badge badge-green';
        statusEl.textContent = L.agentInstallDone(agentName, r.configPath, r.rulesInstalled ? r.rulesPath : '');
        statusEl.classList.remove('hidden');
        showAgentDoneModal(agentName, r.configPath, r.rulesInstalled ? r.rulesPath : '');
      } catch (err) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = err.message;
        statusEl.classList.remove('hidden');
        btnEl.disabled = false;
        btnEl.textContent = origLabel;
      }
    }

    function showAgentDoneModal(agentName, configPath, rulesPath) {
      const modal = document.getElementById('agent-done-modal');
      if (!modal) return;
      const L = t();
      document.getElementById('agent-modal-title').textContent = L.agentModalTitle(agentName);
      document.getElementById('agent-modal-restart-text').textContent = L.agentModalRestart(agentName);
      document.getElementById('btn-close-agent-modal').textContent = L.agentModalBtn;
      const pathsEl = document.getElementById('agent-modal-paths');
      pathsEl.innerHTML = '<div>' + esc(L.agentModalConfigLbl + configPath) + '</div>' +
        (rulesPath ? ('<div>' + esc(L.agentModalRulesLbl + rulesPath) + '</div>') : '');
      modal.classList.remove('hidden');
    }

    function hideAgentDoneModal() {
      const modal = document.getElementById('agent-done-modal');
      if (modal) modal.classList.add('hidden');
    }

    document.getElementById('btn-close-agent-modal').onclick = hideAgentDoneModal;
    document.getElementById('agent-done-modal').onclick = (e) => {
      if (e.target && e.target.id === 'agent-done-modal') hideAgentDoneModal();
    };
    document.getElementById('btn-mcp-modal-cancel').onclick = hideMcpKeyCheckModal;
    document.getElementById('mcp-key-check-modal').onclick = (e) => {
      if (e.target && e.target.id === 'mcp-key-check-modal') hideMcpKeyCheckModal();
    };
    document.getElementById('btn-mcp-modal-config').onclick = () => {
      hideMcpKeyCheckModal();
      switchTab('settings');
      setTimeout(() => {
        const keyInput = document.getElementById('inp-api-key');
        if (keyInput) keyInput.focus();
      }, 60);
    };
    document.getElementById('btn-mcp-modal-disable').onclick = async () => {
      const req = pendingInstallRequest;
      const btn = document.getElementById('btn-mcp-modal-disable');
      btn.disabled = true;
      try {
        await disableDecisionAndRefresh();
        hideMcpKeyCheckModal();
        if (req) {
          await installAgent(req.agentId, req.btnEl, true);
        }
      } catch (err) {
        showToast(err.message, 'warn');
      } finally {
        btn.disabled = false;
      }
    };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideAgentDoneModal();
        hideMcpKeyCheckModal();
      }
    });

    function renderMcpSnippet() {
      const codeEl = document.getElementById('mcp-snippet-code');
      const hintEl = document.getElementById('mcp-client-hint');
      if (!codeEl) return;
      const L = t();
      if (mcpClientPreset === 'claude-code') {
        codeEl.textContent = 'claude mcp add airbrowse -- npx -y @aquelity/airbrowse';
        hintEl.textContent = L.mcpHintClaudeCode;
      } else if (mcpClientPreset === 'codex') {
        codeEl.textContent = [
          '# Codex CLI',
          'codex mcp add airbrowse -- npx -y @aquelity/airbrowse',
          '',
          '# Or append to ~/.codex/config.toml',
          '[mcp_servers.airbrowse]',
          'command = "npx"',
          'args = ["-y", "@aquelity/airbrowse"]',
        ].join('\\n');
        hintEl.textContent = L.mcpHintCodex;
      } else {
        codeEl.textContent = JSON.stringify({
          mcpServers: {
            airbrowse: {
              command: 'npx',
              args: ['-y', '@aquelity/airbrowse'],
            },
          },
        }, null, 2);
        hintEl.textContent = L.mcpHintJson;
      }
    }

    function syncFloatingStarVisibility() {
      const wrap = document.getElementById('floating-star-wrap');
      if (!wrap) return;
      const show = activeTab === 'system' && !starDismissed;
      wrap.classList.toggle('hidden', !show);
    }

    document.getElementById('btn-close-star').onclick = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      starDismissed = true;
      syncFloatingStarVisibility();
    };

    function switchTab(tab) {
      activeTab = tab;
      document.getElementById('tab-dashboard').classList.toggle('active', tab === 'dashboard');
      document.getElementById('tab-settings').classList.toggle('active', tab === 'settings');
      document.getElementById('tab-mcp').classList.toggle('active', tab === 'mcp');
      document.getElementById('tab-system').classList.toggle('active', tab === 'system');
      document.getElementById('view-dashboard').classList.toggle('hidden', tab !== 'dashboard');
      document.getElementById('view-settings').classList.toggle('hidden', tab !== 'settings');
      document.getElementById('view-mcp').classList.toggle('hidden', tab !== 'mcp');
      document.getElementById('view-system').classList.toggle('hidden', tab !== 'system');
      syncFloatingStarVisibility();
      if (tab === 'settings' || tab === 'system') loadConfigData(false);
      if (tab === 'system') {
        loadFeedbackConfig(false);
        loadMoreProducts(lang);
      }
      if (tab === 'mcp') {
        renderMcpSnippet();
        renderRulesSnippet();
        loadAgentsStatus();
      }
    }

    function roundRectPath(ctx, x, y, w, h, r) {
      const rr = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + rr, y, rr);
      ctx.closePath();
    }
`;
}
