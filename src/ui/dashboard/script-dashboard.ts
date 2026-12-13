export const DASHBOARD_SCRIPT_CHARTS = `    function renderRingSvg(pct, size, strokeWidth, centerText, subText) {
      const P = getChartPalette();
      const r = (size - strokeWidth) / 2;
      const c = 2 * Math.PI * r;
      const clamped = Math.max(0, Math.min(100, pct));
      const dash = (clamped / 100) * c;
      const mainFontSize = subText ? '16' : (size >= 80 ? '20' : '11.5');
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
        '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" fill="none" stroke="' + P.ringTrack + '" stroke-width="' + strokeWidth + '"/>' +
        '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" fill="none" stroke="' + P.ringStroke + '" stroke-width="' + strokeWidth + '" stroke-linecap="round" stroke-dasharray="' + dash.toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 ' + (size/2) + ' ' + (size/2) + ')"/>' +
        '<text x="50%" y="' + (subText ? '47%' : '55%') + '" text-anchor="middle" font-size="' + mainFontSize + '" font-weight="700" fill="' + P.ringText + '" font-family="ui-monospace,monospace">' + centerText + '</text>' +
        (subText ? '<text x="50%" y="64%" text-anchor="middle" font-size="10" fill="' + P.ringSub + '">' + subText + '</text>' : '') +
        '</svg>';
    }

    function attachChartHover(host, tooltip, count, renderTipHtml) {
      host.querySelectorAll('.hover-col').forEach((rect) => {
        rect.addEventListener('mouseenter', (ev) => {
          const idx = Number(rect.dataset.idx);
          const html = renderTipHtml(idx);
          if (!html) return;
          tooltip.innerHTML = html;
          tooltip.style.opacity = '1';
          const box = host.getBoundingClientRect();
          const left = Math.min(box.width - 175, Math.max(8, ev.clientX - box.left + 12));
          tooltip.style.left = left + 'px';
          tooltip.style.top = '10px';
        });
        rect.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });
      });
    }

    function fmtHeroTokens(n) {
      const val = Math.max(0, Math.round(Number(n) || 0));
      if (val < 100000) return val.toLocaleString('en-US');
      return (val / 1000).toFixed(2) + 'K';
    }

    function fitHeroTokenSize() {
      const stage = document.getElementById('hero-token-stage');
      const numEl = document.getElementById('val-saved-tokens-hero');
      if (!stage || !numEl) return;
      const maxW = stage.clientWidth;
      if (maxW <= 0) return;
      let size = 48;
      numEl.style.fontSize = size + 'px';
      while (numEl.scrollWidth > maxW && size > 20) {
        size -= 1;
        numEl.style.fontSize = size + 'px';
      }
    }

    let heroAnimRaf = null;
    let heroDisplayNumeric = null;
    let heroPulseTimer = null;

    function applyHeroOdometerText(el, nextText, isStreaming) {
      const prevText = lastHeroTokenText;
      if (prevText === nextText && el.children.length > 0) {
        fitHeroTokenSize();
        return;
      }
      lastHeroTokenText = nextText;
      const sameStructure = prevText.length === nextText.length && prevText.split('').every((ch, i) => {
        const a = ch >= '0' && ch <= '9';
        const b = nextText[i] >= '0' && nextText[i] <= '9';
        return a === b && (a || ch === nextText[i]);
      });

      if (sameStructure && el.children.length === nextText.length) {
        for (let i = 0; i < nextText.length; i++) {
          const ch = nextText[i];
          if (ch >= '0' && ch <= '9') {
            const reel = el.children[i].querySelector('.odo-reel');
            if (reel) {
              reel.style.transitionDelay = isStreaming ? '0ms' : ((i * 35) + 'ms');
              reel.style.transform = 'translateY(-' + (Number(ch) * 10) + '%)';
            }
          }
        }
      } else {
        const digitsHtml = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>';
        el.innerHTML = nextText.split('').map((ch) => {
          if (ch >= '0' && ch <= '9') {
            const initY = isStreaming ? (Number(ch) * 10) : 0;
            return '<span class="odo-digit"><span class="odo-reel" style="transform:translateY(-' + initY + '%)">' + digitsHtml + '</span></span>';
          }
          const cls = ch === 'K' ? 'odo-static odo-unit-k' : 'odo-static';
          return '<span class="' + cls + '">' + ch + '</span>';
        }).join('');
        if (!isStreaming) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              for (let i = 0; i < nextText.length; i++) {
                const ch = nextText[i];
                if (ch >= '0' && ch <= '9' && el.children[i]) {
                  const reel = el.children[i].querySelector('.odo-reel');
                  if (reel) {
                    reel.style.transitionDelay = (i * 35) + 'ms';
                    reel.style.transform = 'translateY(-' + (Number(ch) * 10) + '%)';
                  }
                }
              }
            });
          });
        }
      }
      fitHeroTokenSize();
    }

    function renderHeroTokensOdometer(rawTokens, pulseOnChange) {
      const el = document.getElementById('val-saved-tokens-hero');
      const card = document.getElementById('hero-token-card');
      if (!el) return;
      const target = Math.max(0, Math.round(Number(rawTokens) || 0));
      const prevNumeric = lastHeroTokenValue;
      lastHeroTokenValue = target;

      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shouldStreamRoll = Boolean(pulseOnChange && !reducedMotion && prevNumeric !== null && target > prevNumeric);

      if (heroAnimRaf) {
        cancelAnimationFrame(heroAnimRaf);
        heroAnimRaf = null;
      }

      if (shouldStreamRoll) {
        const startVal = heroDisplayNumeric !== null ? heroDisplayNumeric : prevNumeric;
        const delta = target - startVal;
        if (delta > 0) {
          const durationMs = 3400;
          const startTime = performance.now();
          el.classList.add('is-rolling');
          if (card) {
            card.classList.remove('pulse-update');
            void card.offsetWidth;
            card.classList.add('pulse-update');
            if (heroPulseTimer) clearTimeout(heroPulseTimer);
            heroPulseTimer = setTimeout(() => card.classList.remove('pulse-update'), 3500);
          }
          const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / durationMs);
            const eased = 1 - Math.pow(1 - progress, 1.8);
            const currentVal = progress >= 1 ? target : Math.round(startVal + delta * eased);
            heroDisplayNumeric = currentVal;
            applyHeroOdometerText(el, fmtHeroTokens(currentVal), true);
            if (progress < 1) {
              heroAnimRaf = requestAnimationFrame(tick);
            } else {
              heroAnimRaf = null;
              el.classList.remove('is-rolling');
            }
          };
          heroAnimRaf = requestAnimationFrame(tick);
          return;
        }
      }

      el.classList.remove('is-rolling');
      heroDisplayNumeric = target;
      applyHeroOdometerText(el, fmtHeroTokens(target), false);
    }

    const kpiAnimMap = {};
    function animateKpiValue(key, targetRaw, durationMs, renderFn, allowAnimate = true) {
      const target = Number(targetRaw) || 0;
      const state = kpiAnimMap[key];
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!state) {
        kpiAnimMap[key] = { target, display: target, raf: null };
        renderFn(target);
        return;
      }
      if (state.target === target) {
        if (!state.raf) renderFn(target);
        return;
      }
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = null;
      }
      const startVal = state.display;
      state.target = target;
      const delta = target - startVal;
      if (!allowAnimate || reducedMotion || Math.abs(delta) < 1e-6) {
        state.display = target;
        renderFn(target);
        return;
      }
      const startTime = performance.now();
      const dur = durationMs || 2600;
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / dur);
        const eased = 1 - Math.pow(1 - progress, 1.8);
        const cur = progress >= 1 ? target : (startVal + delta * eased);
        state.display = cur;
        renderFn(cur);
        if (progress < 1) {
          state.raf = requestAnimationFrame(tick);
        } else {
          state.raf = null;
          state.display = target;
          renderFn(target);
        }
      };
      state.raf = requestAnimationFrame(tick);
    }

    function renderTrendChart() {
      const L = t();
      const P = getChartPalette();
      const series = (latestSeries || []).slice(-trendDays);
      const host = document.getElementById('trend-svg-host');
      const tooltip = document.getElementById('trend-tooltip');
      const legendEl = document.getElementById('trend-legend');
      const W = 840, H = 205, padL = 56, padR = 38, padT = 16, padB = 26;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const n = Math.max(series.length, 1);
      const stepX = plotW / n;
      const barW = Math.max(10, Math.min(24, stepX * 0.48));

      if (trendMode === 'rate') {
        const activeDays = series.filter((p) => p.reductionPct !== null);
        const avgPct = activeDays.length > 0
          ? (activeDays.reduce((s, p) => s + p.reductionPct, 0) / activeDays.length).toFixed(1)
          : '0.0';
        document.getElementById('trend-chart-title').textContent = L.rateTitle(trendDays);
        document.getElementById('trend-chart-sub').textContent = L.rateSub(avgPct);
        legendEl.innerHTML =
          '<span class="legend-item"><span class="legend-dot" style="background:' + P.lineGreen + ';"></span>' + L.legendRate + '</span>' +
          '<span class="legend-item"><span class="legend-dash" style="border-color:' + P.guard + ';"></span>90%</span>';

        const yFor = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
        svg += '<defs><linearGradient id="rateArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + P.ringStroke + '" stop-opacity="0.24"/><stop offset="100%" stop-color="' + P.ringStroke + '" stop-opacity="0.01"/></linearGradient></defs>';
        [0, 50, 75, 100].forEach((tv) => {
          const y = yFor(tv);
          svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
          svg += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + tv + '%</text>';
        });
        const y90 = yFor(90);
        svg += '<line x1="' + padL + '" y1="' + y90 + '" x2="' + (W - padR) + '" y2="' + y90 + '" stroke="' + P.guard + '" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.8"/>';
        svg += '<text x="' + (W - padR + 6) + '" y="' + (y90 + 4) + '" font-size="10.5" font-weight="600" fill="' + P.guard + '" font-family="ui-monospace,monospace">90%</text>';

        const pts = [];
        series.forEach((p, idx) => {
          const cx = padL + stepX * idx + stepX / 2;
          if (p.reductionPct !== null) {
            const y = yFor(p.reductionPct);
            pts.push({ x: cx, y });
            const isLast = idx === n - 1;
            svg += '<rect x="' + (cx - barW / 2) + '" y="' + y + '" width="' + barW + '" height="' + (padT + plotH - y) + '" rx="3" fill="' + (isLast ? P.lineGreen : P.ringStroke) + '" opacity="' + (isLast ? '0.45' : '0.28') + '"/>';
          } else {
            svg += '<rect x="' + (cx - barW / 2) + '" y="' + (padT + plotH - 4) + '" width="' + barW + '" height="4" rx="2" fill="' + P.emptyBar + '"/>';
          }
          const showLabel = n <= 15 ? (idx % 2 === 0 || idx === n - 1) : (idx % 5 === 0 || idx === n - 1);
          if (showLabel) {
            svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10.5" fill="' + (idx === n - 1 ? P.tickActive : P.tick) + '" font-family="ui-monospace,monospace">' + p.label + '</text>';
          }
        });
        if (pts.length > 1) {
          const d = pts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)).join(' ');
          const area = d + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L' + pts[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
          svg += '<path d="' + area + '" fill="url(#rateArea)"/>';
          svg += '<path d="' + d + '" fill="none" stroke="' + P.lineGreen + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        pts.forEach((pt) => {
          svg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="3.8" fill="' + P.dotFill + '" stroke="' + P.lineGreen + '" stroke-width="2"/>';
        });
        series.forEach((_, idx) => {
          svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (padL + stepX * idx) + '" y="' + padT + '" width="' + stepX + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
        });
        svg += '</svg>';
        host.innerHTML = svg;

        attachChartHover(host, tooltip, series.length, (idx) => {
          const p = series[idx];
          if (!p) return '';
          return '<div style="font-weight:600;margin-bottom:2px;">' + p.date + '</div>' +
            '<div>' + L.legendRate + ': <b>' + (p.reductionPct === null ? '-' : p.reductionPct + '%') + '</b></div>' +
            '<div>' + L.legendCalls + ': <b>' + p.calls + '</b></div>';
        });
        return;
      }

      const totalSaved = series.reduce((s, p) => s + p.savedBytes, 0);
      const totalCalls = series.reduce((s, p) => s + p.calls, 0);
      document.getElementById('trend-chart-title').textContent = L.bytesTitle(trendDays);
      document.getElementById('trend-chart-sub').textContent = L.bytesSub(fmtBytes(totalSaved), fmtK(Math.round(totalSaved / 4)), totalCalls);
      legendEl.innerHTML =
        '<span class="legend-item"><span class="legend-dot" style="background:' + P.ringStroke + ';"></span>' + L.legendBytes + '</span>' +
        '<span class="legend-item"><span class="legend-bar" style="background:' + P.callBar + ';"></span>' + L.legendCalls + '</span>';

      const maxKB = Math.max(20, ...series.map((p) => p.savedBytes / 1024));
      const yMax = Math.ceil(maxKB / 20) * 20;
      const maxCalls = Math.max(4, ...series.map((p) => p.calls));
      const yForKB = (kb) => padT + plotH - (Math.max(0, Math.min(yMax, kb)) / yMax) * plotH;
      const yForCalls = (c) => padT + plotH - (c / maxCalls) * plotH * 0.72;

      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
      svg += '<defs><linearGradient id="bytesArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + P.ringStroke + '" stop-opacity="0.22"/><stop offset="100%" stop-color="' + P.ringStroke + '" stop-opacity="0.01"/></linearGradient></defs>';
      const fmtAxisKB = (kb) => {
        if (kb <= 0) return '0';
        if (kb >= 1024) return (kb / 1024).toFixed(1) + 'MB';
        return Math.round(kb) + 'KB';
      };
      [0, yMax * 0.5, yMax].forEach((tv) => {
        const y = yForKB(tv);
        svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
        svg += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + fmtAxisKB(tv) + '</text>';
      });

      const pts = [];
      series.forEach((p, idx) => {
        const cx = padL + stepX * idx + stepX / 2;
        const barTop = yForCalls(p.calls);
        const barH = Math.max(p.calls > 0 ? 6 : 3, padT + plotH - barTop);
        svg += '<rect x="' + (cx - barW / 2) + '" y="' + (padT + plotH - barH) + '" width="' + barW + '" height="' + barH + '" rx="3" fill="' + (p.calls > 0 ? P.callBar : P.emptyBar) + '" opacity="' + (p.calls > 0 ? '0.72' : '0.65') + '"/>';
        if (p.calls > 0) {
          pts.push({ x: cx, y: yForKB(p.savedBytes / 1024) });
        }
        const showLabel = n <= 15 ? (idx % 2 === 0 || idx === n - 1) : (idx % 5 === 0 || idx === n - 1);
        if (showLabel) {
          svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10.5" fill="' + (idx === n - 1 ? P.tickActive : P.tick) + '" font-family="ui-monospace,monospace">' + p.label + '</text>';
        }
      });
      if (pts.length > 1) {
        const d = pts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)).join(' ');
        const area = d + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L' + pts[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
        svg += '<path d="' + area + '" fill="url(#bytesArea)"/>';
        svg += '<path d="' + d + '" fill="none" stroke="' + P.ringStroke + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      pts.forEach((pt, i) => {
        const isLast = i === pts.length - 1;
        svg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (isLast ? '4.4' : '3.6') + '" fill="' + (isLast ? P.lineGreen : P.dotFill) + '" stroke="' + (isLast ? P.dotFill : P.ringStroke) + '" stroke-width="2"/>';
      });
      series.forEach((_, idx) => {
        svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (padL + stepX * idx) + '" y="' + padT + '" width="' + stepX + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
      });
      svg += '</svg>';
      host.innerHTML = svg;

      attachChartHover(host, tooltip, series.length, (idx) => {
        const p = series[idx];
        if (!p) return '';
        return '<div style="font-weight:600;margin-bottom:2px;">' + p.date + '</div>' +
          '<div>' + L.legendBytes + ': <b>' + fmtBytes(p.savedBytes) + '</b></div>' +
          '<div>' + L.legendCalls + ': <b>' + p.calls + '</b> (' + p.steps + ' steps)</div>';
      });
    }

    function renderValueFunnels(s) {
      const L = t();
      const isZh = lang === 'zh-CN';
      document.getElementById('funnel-title').textContent = L.funnelTitle;
      document.getElementById('funnel-sub').textContent = L.funnelSub;
      document.getElementById('funnel-badge-noise').textContent = L.funnelBadgeNoise(s.payloadReductionPct.toFixed(1));
      document.getElementById('funnel-badge-turns').textContent = L.funnelBadgeTurns(s.turnsReductionPct);
      document.getElementById('funnel-left-title').textContent = L.funnelLeftTitle;
      document.getElementById('funnel-right-title').textContent = L.funnelRightTitle;

      const decisionOn = !latestEnv || latestEnv.decisionEnabled !== false;
      const MAX_BAR = 84;
      const hasData = (s.totalCalls || 0) > 0;
      const rawTokRaw = Math.round((s.totalRawSnapshotBytes || 0) / 4);
      const rawTokDenom = Math.max(1, rawTokRaw);
      const retTok = Math.max(0, Math.round((s.totalReturnedBytes || 0) / 4));
      const distillTokRaw = Math.max(0, s.totalDistilledTokens || s.totalDecisionInputTokens || 0);
      const distillTok = hasData
        ? Math.min(Math.max(retTok, rawTokRaw), Math.max(retTok, distillTokRaw))
        : 0;
      const useM = rawTokRaw >= 1000000;
      const fmtUnifiedTok = (n) => n === 0 ? '0' : (useM ? (n / 1000000).toFixed(2) + 'M' : (n / 1000).toFixed(1) + 'K');
      const pctDistill = hasData ? Math.min(100, (distillTok / rawTokDenom) * 100) : 0;
      const pctRet = hasData ? Math.min(100, (retTok / rawTokDenom) * 100) : 0;
      const filteredPct = hasData ? Math.max(0, 100 - pctDistill).toFixed(1) : '0.0';
      const stage2CutPct = (distillTok > retTok && distillTok > 0)
        ? ((1 - retTok / distillTok) * 100).toFixed(1)
        : null;

      const renderBarLine = (barClass, widthPct, minW, innerHtml, outerHtml) =>
        '<div class="funnel-row">' +
          '<div class="funnel-bar-line">' +
            '<div class="funnel-bar-track">' +
              '<div class="funnel-bar ' + barClass + '" style="width:' + widthPct.toFixed(1) + '%;min-width:' + minW + 'px;">' + innerHtml + '</div>' +
              '<div class="funnel-inline-meta">' + outerHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const isDark = theme === 'dark';
      const renderTaperedArrow = (gradId, colorHex, noteHtml) =>
        '<div class="funnel-step-arrow">' +
          '<svg class="funnel-arrow-svg" width="48" height="26" viewBox="0 0 48 26" aria-hidden="true">' +
            '<defs>' +
              '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="' + colorHex + '" stop-opacity="0.04"/>' +
                '<stop offset="42%" stop-color="' + colorHex + '" stop-opacity="0.26"/>' +
                '<stop offset="76%" stop-color="' + colorHex + '" stop-opacity="0.70"/>' +
                '<stop offset="100%" stop-color="' + colorHex + '" stop-opacity="0.98"/>' +
              '</linearGradient>' +
            '</defs>' +
            '<path d="M 2 1 C 10 8, 17 11, 18 16 L 13.5 16 L 24 25 L 34.5 16 L 30 16 C 31 11, 38 8, 46 1 Z" fill="url(#' + gradId + ')"/>' +
          '</svg>' +
          '<span class="funnel-arrow-note num">' + noteHtml + '</span>' +
        '</div>';

      const colG1 = isDark ? '#10b981' : '#059669';
      const colG2 = isDark ? '#46d6a0' : '#34d399';
      const colA1 = isDark ? '#d97706' : '#d97706';
      const colA2 = isDark ? '#e4c78f' : '#f59e0b';

      document.getElementById('funnel-left-host').innerHTML =
        '<div class="funnel-bars">' +
          renderBarLine(
            'g-deep has-inner align-right',
            hasData ? MAX_BAR : 24,
            160,
            '<span class="funnel-in-lbl">' + L.funnelRawLbl + '</span><span class="funnel-in-val num">' + fmtUnifiedTok(rawTokRaw) + ' tokens</span>',
            '<span class="funnel-pct num">' + (hasData ? '100%' : '0%') + '</span>'
          ) +
          renderTaperedArrow('fgrad-l1', colG1, L.funnelArrowDistill(filteredPct)) +
          renderBarLine(
            'g-mid',
            Math.max(1.5, (pctDistill / 100) * MAX_BAR),
            10,
            '',
            '<span class="funnel-lbl">' + (decisionOn ? L.funnelDistillLbl : L.funnelDistillLblTwoLayer) + '</span><span class="funnel-val num">' + fmtUnifiedTok(distillTok) + ' tokens</span><span class="funnel-pct num good">' + pctDistill.toFixed(1) + '%</span>' +
              (decisionOn && (s.totalDecisionInputTokens || 0) > 0 ? ('<span class="funnel-sub-note num">' + L.funnelDecisionSlice(fmtUnifiedTok(s.totalDecisionInputTokens)) + '</span>') : '')
          ) +
          renderTaperedArrow('fgrad-l2', colG2, decisionOn ? L.funnelArrowReturn(stage2CutPct) : L.funnelArrowReturnTwoLayer(stage2CutPct)) +
          renderBarLine(
            'g-light',
            Math.min(Math.max(1.5, (pctDistill / 100) * MAX_BAR), Math.max(1.2, (pctRet / 100) * MAX_BAR)),
            8,
            '',
            '<span class="funnel-lbl">' + (decisionOn ? L.funnelFinalLbl : L.funnelFinalLblTwoLayer) + '</span><span class="funnel-val num">' + fmtUnifiedTok(retTok) + ' tokens</span><span class="funnel-pct num good">' + pctRet.toFixed(1) + '%</span>'
          ) +
        '</div>';

      const baseCallsRaw = s.baselineTurns || 0;
      const hasMultiData = baseCallsRaw > 0;
      const baseCallsDenom = Math.max(1, baseCallsRaw);
      const actualCalls = s.multiStepCalls || 0;
      const stage3Calls = decisionOn
        ? Math.min(actualCalls, s.multiStepAiCalls || 0)
        : Math.min(actualCalls, s.multiStepAgentHandoffCalls || 0);
      const detCalls = decisionOn
        ? (s.multiStepDeterministicCalls ?? Math.max(0, actualCalls - stage3Calls))
        : Math.max(0, actualCalls - stage3Calls);
      const detCallPct = actualCalls > 0 ? Number(((detCalls / actualCalls) * 100).toFixed(1)) : 0;
      const multiDecisionTok = s.multiStepDecisionInputTokens ?? s.totalDecisionInputTokens;
      const pctCalls = hasMultiData ? Math.min(100, (actualCalls / baseCallsDenom) * 100) : 0;
      const pctStage3 = hasMultiData ? Math.min(100, (stage3Calls / baseCallsDenom) * 100) : 0;
      const unitCall = isZh ? ' 次' : ' calls';
      const barWCalls = Math.max(12, (pctCalls / 100) * MAX_BAR);
      const barWStage3 = Math.min(barWCalls, Math.max(10, (pctStage3 / 100) * MAX_BAR));
      const row2FitLabelInside = barWCalls >= 30;
      const stage3Note = decisionOn
        ? ('<span class="funnel-sub-note num">' + fmtK(multiDecisionTok) + ' tok</span>')
        : (stage3Calls === 0 ? ('<span class="funnel-sub-note">' + L.funnelHandoffZeroNote + '</span>') : '');

      document.getElementById('funnel-right-host').innerHTML =
        '<div class="funnel-bars">' +
          renderBarLine(
            'g-deep has-inner align-between',
            hasMultiData ? MAX_BAR : 24,
            180,
            '<span class="funnel-in-val num">' + baseCallsRaw + unitCall + '</span><span class="funnel-in-lbl">' + L.turnsCompareBase + '</span>',
            '<span class="funnel-pct num">' + (hasMultiData ? '100%' : '0%') + '</span>'
          ) +
          renderTaperedArrow('fgrad-r1', colG1, L.funnelArrowBatch(s.savedMainModelTurns)) +
          renderBarLine(
            row2FitLabelInside ? 'g-mid has-inner align-between' : 'g-mid has-inner align-left',
            barWCalls,
            row2FitLabelInside ? 140 : 62,
            row2FitLabelInside
              ? ('<span class="funnel-in-val num">' + actualCalls + unitCall + '</span><span class="funnel-in-lbl">' + L.funnelCallsLbl + '</span>')
              : ('<span class="funnel-in-val num">' + actualCalls + unitCall + '</span>'),
            (row2FitLabelInside ? '' : ('<span class="funnel-lbl">' + L.funnelCallsLbl + '</span>')) +
              '<span class="funnel-pct num good">' + pctCalls.toFixed(1) + '%</span>'
          ) +
          renderTaperedArrow('fgrad-r2', colG2, L.funnelArrowDet(detCalls, detCallPct.toFixed(1))) +
          renderBarLine(
            'g-light has-inner align-left',
            barWStage3,
            56,
            '<span class="funnel-in-val num">' + stage3Calls + unitCall + '</span>',
            '<span class="funnel-lbl">' + (decisionOn ? L.funnelDecLbl : L.funnelDecLblTwoLayer) + '</span><span class="funnel-pct num good">' + pctStage3.toFixed(1) + '%</span>' + stage3Note
          ) +
        '</div>';
    }

    function renderDistillDistributionChart() {
      const L = t();
      const items = latestRecentDistill || [];
      const host = document.getElementById('distill-svg-host');
      const tooltip = document.getElementById('distill-tooltip');
      const pill = document.getElementById('distill-chart-pill');

      document.getElementById('distill-chart-title').textContent = L.distillChartTitle;
      document.getElementById('distill-chart-sub').textContent = L.distillChartSub(items.length);

      if (items.length === 0) {
        pill.className = 'badge badge-green';
        pill.textContent = L.splitBadge;
        host.innerHTML = '<div style="padding:54px 12px;text-align:center;color:var(--muted);font-size:12.5px;">' + L.distillNoCalls + '</div>';
        return;
      }

      const okCount = items.filter((d) => d.tokensPerCall <= 3500).length;
      pill.className = 'badge ' + (okCount === items.length ? 'badge-green' : 'badge-amber');
      pill.textContent = L.distillChartPill(okCount, items.length);

      const W = 560, H = 185, padL = 44, padR = 38, padT = 16, padB = 24;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const maxVal = Math.max(4200, ...items.map((d) => d.tokensPerCall));
      const yMax = Math.ceil(maxVal / 1000) * 1000;
      const yFor = (v) => padT + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

      const P = getChartPalette();
      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
      [0, Math.round(yMax / 2), yMax].forEach((tv) => {
        const y = yFor(tv);
        svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
        svg += '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + (tv === 0 ? '0' : (tv / 1000).toFixed(1) + 'k') + '</text>';
      });

      const yGuard = yFor(3500);
      svg += '<line x1="' + padL + '" y1="' + yGuard + '" x2="' + (W - padR) + '" y2="' + yGuard + '" stroke="' + P.guard + '" stroke-width="1.3" stroke-dasharray="5 4"/>';
      svg += '<text x="' + (W - padR + 4) + '" y="' + (yGuard + 4) + '" font-size="10" font-weight="600" fill="' + P.guard + '" font-family="ui-monospace,monospace">3.5k</text>';

      const slotW = plotW / items.length;
      const barW = Math.max(8, Math.min(24, slotW * 0.62));
      items.forEach((d, idx) => {
        const cx = padL + slotW * idx + slotW / 2;
        const y = yFor(d.tokensPerCall);
        const h = Math.max(4, padT + plotH - y);
        const color = d.tokensPerCall <= 3500 ? '#10b981' : '#f59e0b';
        svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (cx - barW / 2) + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="3.5" fill="' + color + '" opacity="0.88" style="cursor:pointer"/>';
        if (items.length <= 12 || idx === 0 || idx === items.length - 1 || idx % 4 === 0) {
          svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="ui-monospace,monospace">#' + d.index + '</text>';
        }
      });
      svg += '</svg>';
      host.innerHTML = svg;

      attachChartHover(host, tooltip, items.length, (idx) => {
        const d = items[idx];
        if (!d) return '';
        return '<div style="font-weight:600;margin-bottom:2px;">#' + d.index + ' · ' + esc(d.tool) + '</div>' +
          '<div>Tokens: <b>' + d.tokensPerCall.toLocaleString() + '</b></div>' +
          '<div>Model: <b>' + esc(d.provider) + '/' + esc(d.model) + '</b></div>';
      });
    }

    function renderTurnsAndStatusCard(s) {
      const L = t();
      const multiCalls = (s.multiStepCalls ?? s.totalCalls) || 0;
      document.getElementById('val-compare-base').textContent = s.baselineTurns + ' ' + L.turnsCompareUnit;
      document.getElementById('val-compare-sb').textContent = multiCalls + ' ' + L.turnsCompareUnit;
      document.getElementById('turns-compare-badge').textContent = '-' + s.turnsReductionPct + '%';
      const ratio = s.baselineTurns > 0 ? Math.max(8, Math.round((multiCalls / s.baselineTurns) * 100)) : 100;
      document.getElementById('bar-compare-sb').style.width = ratio + '%';

      const b = s.statusBuckets || { completed: s.totalCalls, earlyStop: 0, verificationFailed: 0, otherError: 0 };
      const total = Math.max(1, s.totalCalls);
      document.getElementById('lbl-status-total').textContent = s.totalCalls + ' calls';
      const segs = [
        { key: 'completed', label: L.statusCompleted, count: b.completed, color: '#10b981' },
        { key: 'earlyStop', label: L.statusEarlyStop, count: b.earlyStop, color: '#3b82f6' },
        { key: 'verifyFail', label: L.statusVerifyFail, count: b.verificationFailed, color: '#f59e0b' },
        { key: 'other', label: L.statusOther, count: b.otherError, color: '#94a3b8' },
      ];
      document.getElementById('status-stack-bar').innerHTML = segs
        .filter((x) => x.count > 0)
        .map((x) => '<div class="status-seg" style="width:' + ((x.count / total) * 100).toFixed(1) + '%;background:' + x.color + ';"></div>')
        .join('');
      document.getElementById('status-legend').innerHTML = segs
        .filter((x) => x.count > 0 || x.key === 'completed' || x.key === 'earlyStop')
        .map((x) => '<span class="legend-item"><span class="legend-dot" style="background:' + x.color + ';"></span>' + x.label + ': <b class="num">' + x.count + '</b></span>')
        .join('');
    }

    function renderDashboard(animateNumbers = false) {
      const L = t();
      const s = latestStats;
      const env = latestEnv;

      const decisionOn = !env || env.decisionEnabled !== false;
      const pill = document.getElementById('header-status');
      const pillText = document.getElementById('header-status-text');
      if (!decisionOn) {
        pill.classList.remove('warn');
        pillText.textContent = L.statusTwoLayer;
      } else if (env && env.hasProviderKey) {
        pill.classList.remove('warn');
        pillText.textContent = L.statusReady(env.provider === 'google' ? 'Gemini Decision 1' : env.model);
      } else {
        pill.classList.add('warn');
        pillText.textContent = L.statusMissing;
      }

      if (!s || (s.totalCalls === 0 && currentWindow === 'all')) {
        const hasKey = Boolean(env && env.hasProviderKey);
        const eBadge = document.getElementById('empty-badge');
        const eTitle = document.getElementById('empty-title');
        const eDesc = document.getElementById('empty-desc');
        const ePrimary = document.getElementById('btn-empty-setup');
        const eRefresh = document.getElementById('btn-empty-refresh');
        if (!decisionOn) {
          eBadge.className = 'badge badge-green';
          eBadge.textContent = L.emptyTwoLayerBadge;
          eTitle.textContent = L.emptyTwoLayerTitle;
          eDesc.textContent = L.emptyTwoLayerDesc;
          ePrimary.textContent = L.emptyReadyBtn;
          ePrimary.dataset.target = 'mcp';
          eRefresh.textContent = L.emptyRefreshBtn;
          eRefresh.classList.remove('hidden');
        } else if (hasKey) {
          eBadge.className = 'badge badge-green';
          eBadge.textContent = L.emptyReadyBadge;
          eTitle.textContent = L.emptyReadyTitle;
          eDesc.textContent = L.emptyReadyDesc;
          ePrimary.textContent = L.emptyReadyBtn;
          ePrimary.dataset.target = 'mcp';
          eRefresh.textContent = L.emptyRefreshBtn;
          eRefresh.classList.remove('hidden');
        } else {
          eBadge.className = 'badge badge-amber';
          eBadge.textContent = L.emptyMissingBadge;
          eTitle.textContent = L.emptyTitle;
          eDesc.textContent = L.emptyDesc;
          ePrimary.textContent = L.emptySetup;
          ePrimary.dataset.target = 'settings';
          eRefresh.classList.add('hidden');
        }
        const step1Ready = !decisionOn || hasKey;
        const installedAgentsCount = (latestAgents || []).filter((a) => a && a.mcpInstalled).length;
        const step2Ready = installedAgentsCount > 0;
        const s1 = document.getElementById('onb-step-1');
        const s2 = document.getElementById('onb-step-2');
        const s1Badge = document.getElementById('onb-step-1-badge');
        const s2Badge = document.getElementById('onb-step-2-badge');
        const s3Badge = document.getElementById('onb-step-3-badge');
        if (s1) s1.classList.toggle('is-done', step1Ready);
        if (s2) s2.classList.toggle('is-done', step2Ready);
        if (s1Badge) {
          s1Badge.className = 'badge ' + (step1Ready ? 'badge-green' : 'badge-amber');
          s1Badge.textContent = step1Ready ? L.onbStepDone : L.onbStepPending;
        }
        if (s2Badge) {
          s2Badge.className = 'badge ' + (step2Ready ? 'badge-green' : 'badge-slate');
          s2Badge.textContent = step2Ready ? L.onbStepDone : L.onbStepPending;
        }
        if (s3Badge) s3Badge.textContent = L.onbStepOptional;
        document.getElementById('onb-step-1-title').textContent = L.onbStep1Title;
        document.getElementById('onb-step-1-desc').textContent = step1Ready ? L.onbStep1DescReady : L.onbStep1DescPending;
        document.getElementById('btn-onb-step-1').textContent = L.onbStep1Btn;
        document.getElementById('onb-step-2-title').textContent = L.onbStep2Title;
        document.getElementById('onb-step-2-desc').textContent = step2Ready ? L.onbStep2DescReady(installedAgentsCount) : L.onbStep2DescPending;
        document.getElementById('btn-onb-step-2').textContent = L.onbStep2Btn;
        document.getElementById('onb-step-3-title').textContent = L.onbStep3Title;
        document.getElementById('onb-step-3-desc').textContent = L.onbStep3Desc;
        const demoBtn = document.getElementById('btn-empty-demo');
        if (demoBtn && !demoBtn.disabled) demoBtn.textContent = L.onbDemoBtn;
        document.getElementById('dashboard-empty').classList.remove('hidden');
        document.getElementById('dashboard-content').classList.add('hidden');
        return;
      }
      document.getElementById('dashboard-empty').classList.add('hidden');
      document.getElementById('dashboard-content').classList.remove('hidden');

      renderHeroTokensOdometer(s.estimatedSavedMainTokens, animateNumbers);
      const costAnchorEl = document.getElementById('hero-cost-anchor');
      if (costAnchorEl) {
        const savedTok = Math.max(0, Number(s.estimatedSavedMainTokens) || 0);
        if (savedTok > 0) {
          const estAmt = (savedTok / 1000000) * (lang === 'zh-CN' ? 21 : 3);
          costAnchorEl.textContent = estAmt < 0.01 ? L.heroCostAnchorSmall : L.heroCostAnchor(estAmt.toFixed(2));
          costAnchorEl.classList.remove('hidden');
        } else {
          costAnchorEl.classList.add('hidden');
        }
      }

      animateKpiValue('saved-turns', s.savedMainModelTurns, 2600, (v) => {
        document.getElementById('val-saved-turns').textContent = Math.round(v) + (L.kpiTurnsUnit ? ' ' + L.kpiTurnsUnit : '');
      }, animateNumbers);
      animateKpiValue('turns-pct', s.turnsReductionPct, 2600, (v) => {
        document.getElementById('val-turns-pct').textContent = '-' + Math.round(v) + '%';
      }, animateNumbers);
      document.getElementById('sub-kpi-turns').textContent = L.kpiTurnsSub(s.totalSteps, (s.multiStepCalls ?? s.totalCalls) || 0, s.baselineTurns);
      document.getElementById('spark-turns').innerHTML =
        '<svg viewBox="0 0 220 26" width="100%" height="26"><path d="M2 22 L44 19 L88 18 L132 13 L176 9 L218 4" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round"/><circle cx="218" cy="4" r="3" fill="#10b981"/></svg>';

      // Adaptive 2-layer vs 3-layer layout (Option A)
      document.getElementById('card-kpi-calls').classList.toggle('hidden', !decisionOn);
      document.getElementById('card-kpi-payload-top').classList.toggle('hidden', decisionOn);
      document.getElementById('card-payload-side').classList.toggle('hidden', !decisionOn);
      document.getElementById('row-trend-payload').classList.toggle('full-width', !decisionOn);

      const cardDistillChart = document.getElementById('card-distill-chart');
      const cardSplitDonut = document.getElementById('card-split-donut');
      const cardEnvSummary = document.getElementById('card-env-summary');
      const rowDistillTurns = document.getElementById('row-distill-turns');
      const rowSplitEnv = document.getElementById('row-split-env');
      if (!decisionOn) {
        cardDistillChart.classList.add('hidden');
        cardSplitDonut.classList.add('hidden');
        rowSplitEnv.classList.add('hidden');
        if (cardEnvSummary.parentNode !== rowDistillTurns) {
          rowDistillTurns.appendChild(cardEnvSummary);
        }
      } else {
        cardDistillChart.classList.remove('hidden');
        cardSplitDonut.classList.remove('hidden');
        rowSplitEnv.classList.remove('hidden');
        if (cardEnvSummary.parentNode !== rowSplitEnv) {
          rowSplitEnv.appendChild(cardEnvSummary);
        }
      }

      const payloadSubStr = L.kpiPayloadSub(fmtBytes(s.totalRawSnapshotBytes), fmtBytes(s.totalReturnedBytes), fmtK(s.estimatedSavedMainTokens));
      animateKpiValue('payload-pct', s.payloadReductionPct, 2600, (v) => {
        document.getElementById('val-reduction-pct').textContent = v.toFixed(1) + '%';
        document.getElementById('ring-payload').innerHTML = renderRingSvg(v, 96, 9, Math.round(v) + '%', '');
        document.getElementById('val-reduction-pct-top').textContent = v.toFixed(1) + '%';
        document.getElementById('ring-payload-top').innerHTML = renderRingSvg(v, 66, 7, Math.round(v) + '%', '');
      }, animateNumbers);
      animateKpiValue('saved-bytes', s.totalSavedBytes, 2600, (v) => {
        const txt = L.kpiSavedBytes(fmtBytes(Math.round(v)));
        document.getElementById('sub-saved-bytes').textContent = txt;
        document.getElementById('sub-saved-bytes-top').textContent = txt;
      }, animateNumbers);
      document.getElementById('sub-kpi-payload').textContent = payloadSubStr;
      document.getElementById('sub-kpi-payload-top').textContent = payloadSubStr;

      const tipDistillEl = document.getElementById('tip-kpi-distill');
      if (decisionOn) {
        document.getElementById('lbl-kpi-distill').textContent = L.kpiDistill;
        if (tipDistillEl) tipDistillEl.setAttribute('data-tip', L.tipKpiDistill);
        document.getElementById('tag-kpi-distill').textContent = 'DISTILL';
        document.getElementById('scale-distill-mid').textContent = '3.5k';
        document.getElementById('scale-distill-max').textContent = '50k TPM';
        document.getElementById('sub-kpi-distill').textContent = L.kpiDistillSub;
        animateKpiValue('avg-distill', s.avgDistillTokens, 2600, (v) => {
          document.getElementById('val-avg-distill').innerHTML = Math.round(v).toLocaleString() + ' <span style="font-size:13px;font-weight:500;color:var(--muted);">tokens</span>';
        }, animateNumbers);
        const dBadge = document.getElementById('val-distill-badge');
        dBadge.textContent = s.distillHealthy ? L.distillHealthy : L.distillWarn;
        dBadge.className = 'badge ' + (s.distillHealthy ? 'badge-green' : 'badge-amber');
        const dBar = document.getElementById('bar-distill');
        dBar.style.width = Math.min(100, Math.max(4, (s.avgDistillTokens / 5000) * 100)) + '%';
        dBar.className = 'meter-fill' + (s.distillHealthy ? '' : ' warn');
      } else {
        const avgRet = s.avgReturnedTokens ?? Math.round((s.totalReturnedBytes || 0) / 4 / Math.max(1, s.totalCalls || 1));
        const retHealthy = avgRet <= 1500;
        document.getElementById('lbl-kpi-distill').textContent = L.kpiReceipt;
        if (tipDistillEl) tipDistillEl.setAttribute('data-tip', L.tipKpiReceipt);
        document.getElementById('tag-kpi-distill').textContent = 'RECEIPT';
        document.getElementById('scale-distill-mid').textContent = '1k';
        document.getElementById('scale-distill-max').textContent = '4k tok';
        document.getElementById('sub-kpi-distill').textContent = L.kpiReceiptSub;
        animateKpiValue('avg-distill', avgRet, 2600, (v) => {
          document.getElementById('val-avg-distill').innerHTML = Math.round(v).toLocaleString() + ' <span style="font-size:13px;font-weight:500;color:var(--muted);">tokens</span>';
        }, animateNumbers);
        const dBadge = document.getElementById('val-distill-badge');
        dBadge.textContent = retHealthy ? L.receiptHealthy : L.receiptWarn;
        dBadge.className = 'badge ' + (retHealthy ? 'badge-green' : 'badge-amber');
        const dBar = document.getElementById('bar-distill');
        dBar.style.width = Math.min(100, Math.max(4, (avgRet / 4000) * 100)) + '%';
        dBar.className = 'meter-fill' + (retHealthy ? '' : ' warn');
      }

      if (decisionOn) {
        animateKpiValue('decision-calls', s.totalDecisionCalls, 2600, (v) => {
          document.getElementById('val-cost').textContent = L.kpiCostVal(Math.round(v).toLocaleString());
        }, animateNumbers);
        const tokStr = fmtK(s.totalDecisionInputTokens);
        document.getElementById('sub-kpi-cost').textContent = L.kpiCostSub(tokStr);
        const Pq = getChartPalette();
        const rawLast7 = (latestSeries || []).slice(-7);
        const last7 = rawLast7.length < 7
          ? Array.from({ length: 7 - rawLast7.length }, () => ({ label: '', decisionCalls: 0 })).concat(rawLast7)
          : rawLast7;
        const maxDecisionCalls7d = Math.max(0, ...last7.map((d) => Number(d && d.decisionCalls || 0)));
        document.getElementById('bars-quota').innerHTML = last7.map((d) => {
          const calls = Number(d && d.decisionCalls || 0);
          const hasCalls = calls > 0 && maxDecisionCalls7d > 0;
          const h = hasCalls ? Math.max(5, Math.round((calls / maxDecisionCalls7d) * 22)) : 3;
          const bg = hasCalls ? Pq.ringStroke : Pq.emptyBar;
          const tip = d && d.label ? (' title="' + esc(L.kpiCallsBarTip(d.label, calls.toLocaleString())) + '"') : '';
          return '<div' + tip + ' style="flex:1;height:' + h + 'px;border-radius:3px;background:' + bg + ';"></div>';
        }).join('');
      }

      renderTrendChart();
      renderValueFunnels(s);
      if (decisionOn) {
        renderDistillDistributionChart();
      }
      renderTurnsAndStatusCard(s);

      if (decisionOn) {
        document.getElementById('lbl-split-total').textContent = L.splitTotal(s.totalSteps);
        const aiSteps = Math.max(0, s.totalSteps - s.deterministicSteps);
        const aiPct = Number((100 - s.deterministicRatePct).toFixed(1));
        document.getElementById('donut-split').innerHTML = renderRingSvg(s.deterministicRatePct, 112, 11, s.deterministicRatePct.toFixed(1) + '%', L.splitCenter);
        document.getElementById('val-split-det').textContent = s.deterministicRatePct.toFixed(1) + '% (' + s.deterministicSteps + ')';
        document.getElementById('val-split-ai').textContent = aiPct.toFixed(1) + '% (' + aiSteps + ')';
        document.getElementById('lbl-split-footer').textContent = L.splitFooter(s.avgLatencyMs, s.successRatePct);
      }

      if (env) {
        const keyMask = env.provider === 'google' ? env.keys.geminiApiKey : env.keys.jevApiKey;
        const providerHtml = decisionOn
          ? ('<div class="env-row"><span class="env-k">' + L.envProvider + '</span><span class="env-v mono">' + esc(env.provider) + ' / ' + esc(env.model) + '</span></div>' +
             '<div class="env-row"><span class="env-k">' + L.envKey + '</span><span class="env-v">' + (env.hasProviderKey ? ('<span style="color:#059669;">● </span>' + L.envKeyOk(esc(keyMask || '****'))) : L.envKeyNo) + '</span></div>')
          : ('<div class="env-row"><span class="env-k">' + L.envProvider + '</span><span class="env-v"><span style="color:#059669;">● </span>' + L.envDecisionDisabled + '</span></div>');
        document.getElementById('env-summary-list').innerHTML =
          providerHtml +
          '<div class="env-row"><span class="env-k">' + L.envBrowser + '</span><span class="env-v">' + esc(env.browserLabel) + '</span></div>' +
          '<div class="env-row"><span class="env-k">' + L.envProxy + '</span><span class="env-v">' + (env.network.proxyConfigured ? L.envProxyOn : L.envProxyDirect) + '</span></div>';
        document.getElementById('lbl-env-rev').textContent = 'Revision #' + env.revision;
      }

      const byProviderBtn = document.querySelector('#breakdown-control [data-dim="byProvider"]');
      if (byProviderBtn) {
        const hideProvTab = !decisionOn && (s.totalDecisionCalls || 0) === 0;
        byProviderBtn.classList.toggle('hidden', hideProvTab);
        if (hideProvTab && breakdownDim === 'byProvider') {
          breakdownDim = 'byTool';
          document.querySelectorAll('#breakdown-control .seg-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.dim === 'byTool');
          });
        }
      }

      const detailsSummaryEl = document.getElementById('lbl-details-summary');
      if (detailsSummaryEl) detailsSummaryEl.textContent = L.detailsSummaryTitle;
      const detailsCountEl = document.getElementById('badge-details-count');
      if (detailsCountEl) detailsCountEl.textContent = L.detailsSummaryCount(s.totalCalls || 0, (latestRecentTraces || []).length);

      renderBreakdownTable();
      renderRecentTraces();
    }

    function fmtTraceTime(iso) {
      if (!iso) return '-';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso).slice(11, 19);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      return mm + '/' + dd + ' ' + hh + ':' + mi + ':' + ss;
    }

    function formatTraceStatus(status, L) {
      if (status === 'completed') return { cls: 'ok', text: L.traceStatusOk };
      if (status === 'ambiguous') return { cls: 'warn', text: L.traceStatusAmbiguous };
      if (status === 'no_match') return { cls: 'warn', text: L.traceStatusNoMatch };
      if (status === 'stale_target') return { cls: 'warn', text: L.traceStatusStale };
      if (status === 'budget_exceeded') return { cls: 'warn', text: L.traceStatusBudget };
      if (status === 'verification_failed') return { cls: 'err', text: L.traceStatusVerify };
      if (status === 'action_failed') return { cls: 'err', text: L.traceStatusActionFailed };
      if (status === 'provider_not_configured') return { cls: 'warn', text: L.traceStatusNoKey };
      if (status === 'provider_unavailable') return { cls: 'err', text: L.traceStatusProviderErr };
      return { cls: 'err', text: status || 'error' };
    }

    function renderRecentTraces() {
      const tbody = document.getElementById('trace-tbody');
      if (!tbody) return;
      const L = t();
      const allRows = latestRecentTraces || [];
      const rows = traceFilter === 'issues' ? allRows.filter((r) => r.status !== 'completed') : allRows;
      if (rows.length === 0) {
        const emptyMsg = traceFilter === 'issues' ? L.traceEmptyIssues : L.traceEmptyAll;
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:18px 12px;">' + esc(emptyMsg) + '</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map((r) => {
        let pathCls = 'det';
        let pathText = L.tracePathDet;
        if (r.decisionCalls > 0 && r.deterministicSteps > 0) {
          pathCls = 'mix';
          pathText = L.tracePathMix(r.deterministicSteps, r.decisionCalls);
        } else if (r.decisionCalls > 0) {
          pathCls = 'ai';
          pathText = L.tracePathAi(r.decisionCalls);
        } else if (r.status === 'provider_unavailable' || r.status === 'provider_not_configured') {
          pathCls = 'ai';
          pathText = L.tracePathAiFailed;
        }
        const st = formatTraceStatus(r.status, L);
        const stepsBadge = r.stepsExecuted > 1 ? (' <span style="color:var(--muted);font-size:11px;">(' + r.stepsExecuted + 's)</span>') : '';
        return (
          '<tr>' +
            '<td class="mono" style="font-size:12px;color:var(--muted);white-space:nowrap;">' + esc(fmtTraceTime(r.ts)) + '</td>' +
            '<td class="mono" style="font-weight:500;white-space:nowrap;">' + esc(r.tool) + stepsBadge + '</td>' +
            '<td class="mono" style="font-size:12px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(r.domain) + '">' + esc(r.domain) + '</td>' +
            '<td><span class="trace-pill ' + pathCls + '">' + esc(pathText) + '</span></td>' +
            '<td class="right num" style="white-space:nowrap;">' + fmtBytes(r.savedBytes) + ' <span style="color:var(--muted);font-size:11px;">(' + r.reductionPct.toFixed(0) + '%)</span></td>' +
            '<td class="right num" style="color:var(--muted);white-space:nowrap;">' + r.latencyMs + 'ms</td>' +
            '<td class="right"><span class="trace-status ' + st.cls + '">' + esc(st.text) + '</span></td>' +
          '</tr>'
        );
      }).join('');
    }

    function renderBreakdownTable() {
      const s = latestStats;
      const tbody = document.getElementById('breakdown-tbody');
      if (!s) return;
      const rows = s[breakdownDim] || [];
      if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-3);padding:20px 12px;">' + (lang === 'zh-CN' ? '当前时间范围暂无记录' : 'No records in this window') + '</td></tr>';
        return;
      }
      const L = DICT[lang] || DICT.en;
      tbody.innerHTML = rows.map((r) => {
        const isDeterministicProvider = breakdownDim === 'byProvider' && r.name === 'deterministic';
        const displayName = isDeterministicProvider ? L.providerDeterministic : r.name;
        const nameCellClass = isDeterministicProvider ? '' : ' class="mono"';
        return (
          '<tr>' +
            '<td' + nameCellClass + ' style="font-weight:500;">' + esc(displayName) + '</td>' +
            '<td class="right num">' + r.calls + '</td>' +
            '<td class="right num">' + fmtBytes(r.savedBytes) + '</td>' +
            '<td><span class="impact-cell"><span class="impact-track"><span class="impact-fill" style="width:' + Math.min(100, r.reductionPct) + '%"></span></span><span class="num" style="font-weight:600;min-width:46px;">' + r.reductionPct.toFixed(1) + '%</span></span></td>' +
            '<td class="right num" style="color:var(--muted);">' + r.avgLatencyMs + 'ms</td>' +
          '</tr>'
        );
      }).join('');
    }
`;
