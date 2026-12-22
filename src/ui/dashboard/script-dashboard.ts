export const DASHBOARD_SCRIPT_CHARTS = `    function renderRingSvg(pct, size, strokeWidth, centerText, subText) {
      const P = getChartPalette();
      const r = (size - strokeWidth) / 2;
      const c = 2 * Math.PI * r;
      const clamped = Math.max(0, Math.min(100, pct));
      const dash = (clamped / 100) * c;
      const mainFontSize = subText ? '16' : (size >= 80 ? '20' : (String(centerText).length >= 5 ? '11' : '11.5'));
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
      if (val < 100000) return fmtGroupedInt(val);
      return (val / 1000).toFixed(2) + 'K';
    }

    function fitHeroTokenSize() {
      const stage = document.getElementById('hero-token-stage');
      const numEl = document.getElementById('val-saved-tokens-hero');
      if (!stage || !numEl) return;
      const maxW = stage.clientWidth - stage.querySelector('.ab-unit').offsetWidth - 14;
      if (maxW <= 0) return;
      let size = stage.clientWidth < 430 ? 42 : 54;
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
            applyHeroOdometerText(el, fmtGroupedInt(currentVal), true);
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
      applyHeroOdometerText(el, fmtGroupedInt(target), false);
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
      const W = Math.max(315,Math.min(960,host.clientWidth || 840)), H = W < 430 ? 176 : 212, padL = 56, padR = 38, padT = 16, padB = 26;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const n = Math.max(series.length, 1);
      const stepX = plotW / n;
      const barW = Math.max(2, Math.min(24, stepX * 0.48));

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
          const showLabel = idx === n - 1 || (idx % Math.max(2,Math.ceil(47 / stepX)) === 0 && (n - 1 - idx)*stepX > 40);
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
        const showLabel = idx === n - 1 || (idx % Math.max(2,Math.ceil(47 / stepX)) === 0 && (n - 1 - idx)*stepX > 40);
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
      document.getElementById('funnel-badge-turns').textContent = L.funnelBadgeTurns(s.turnsReductionPct);
      document.getElementById('funnel-badge-noise').textContent = L.funnelBadgeNoise(s.payloadReductionPct.toFixed(1));

      const host = document.getElementById('flow-pipeline-host');
      if (!host) return;

      const decisionOn = !latestEnv || latestEnv.decisionEnabled !== false;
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
      const avgRet = s.avgReturnedTokens ?? Math.round((s.totalReturnedBytes || 0) / 4 / Math.max(1, s.totalCalls || 1));

      const baseTurns = s.baselineTurns || 0;
      const actualTurns = s.multiStepCalls || 0;
      const hasMultiData = baseTurns > 0;
      const baseTurnsDenom = Math.max(1, baseTurns);
      const pctBatched = hasMultiData ? Math.min(100, (actualTurns / baseTurnsDenom) * 100) : 0;
      const unitTurn = isZh ? ' 轮' : ' turns';

      const stage3Calls = decisionOn
        ? Math.min(actualTurns, s.multiStepAiCalls || 0)
        : Math.min(actualTurns, s.multiStepAgentHandoffCalls || 0);
      const detCalls = decisionOn
        ? (s.multiStepDeterministicCalls ?? Math.max(0, actualTurns - stage3Calls))
        : Math.max(0, actualTurns - stage3Calls);
      const detCallPct = actualTurns > 0 ? ((detCalls / actualTurns) * 100) : 0;
      const stage3Pct = actualTurns > 0 ? ((stage3Calls / actualTurns) * 100) : 0;
      const multiDecisionTok = s.multiStepDecisionInputTokens ?? s.totalDecisionInputTokens;
      const stage3Sub = decisionOn
        ? (multiDecisionTok > 0 ? ('<span class="flow-route-sub">' + fmtK(multiDecisionTok) + ' tokens</span>') : '')
        : (stage3Calls === 0 ? ('<span class="flow-route-sub">' + L.funnelHandoffZeroNote + '</span>') : '');

      const arrowSvg =
        '<div class="flow-arrow" aria-hidden="true"><i></i>' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
            '<line x1="4" y1="12" x2="19" y2="12"/>' +
            '<polyline points="13 6 19 12 13 18"/>' +
          '</svg>' +
        '</div>';

      const stage1Html =
        '<div class="flow-stage">' +
          '<div>' +
            '<div class="flow-step-head"><span class="flow-step-num">01</span><span class="flow-step-title">' + esc(L.flowStep1Title) + '</span><svg class="ab-route" viewBox="0 0 92 28" aria-hidden="true" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"><circle cx="3" cy="4" r="1.6"/><circle cx="3" cy="10" r="1.6"/><circle cx="3" cy="18" r="1.6"/><circle cx="3" cy="24" r="1.6"/><path d="M3 4 C38 4 34 14 63 14 H88 M3 10 C38 10 34 14 63 14 H88 M3 18 C38 18 34 14 63 14 H88 M3 24 C38 24 34 14 63 14 H88" opacity=".34"/><path class="ab-line" d="M3 4 C38 4 34 14 63 14 H88 M3 10 C38 10 34 14 63 14 H88 M3 18 C38 18 34 14 63 14 H88 M3 24 C38 24 34 14 63 14 H88"/><circle cx="88" cy="14" r="2.8" fill="currentColor"/></svg></div>' +
            '<p class="flow-step-desc">' + esc(L.flowStep1Desc) + '</p>' +
          '</div>' +
          '<div class="flow-body">' +
            '<div class="flow-bar-group">' +
              '<div class="flow-bar-meta"><span class="flow-bar-lbl">' + esc(L.flowBaseTurnsLbl) + '</span><span class="flow-bar-val num">' + baseTurns + unitTurn + '</span></div>' +
              '<div class="flow-bar-track"><div class="flow-bar-fill is-base" style="width:' + (hasMultiData ? '100' : '0') + '%"></div></div>' +
            '</div>' +
            '<div class="flow-bar-group">' +
              '<div class="flow-bar-meta"><span class="flow-bar-lbl">' + esc(L.flowBatchedTurnsLbl) + '</span><span class="flow-bar-val num">' + actualTurns + unitTurn + ' <span class="badge badge-green" style="padding:1px 6px;font-size:10.5px;">' + pctBatched.toFixed(1) + '%</span></span></div>' +
              '<div class="flow-bar-track"><div class="flow-bar-fill is-green" style="width:' + (hasMultiData ? Math.max(4, pctBatched).toFixed(1) : '0') + '%"></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="flow-callout num"><span>' + L.flowStep1Callout(s.savedMainModelTurns || 0, s.turnsReductionPct || 0) + '</span></div>' +
        '</div>';

      const stage2Html =
        '<div class="flow-stage">' +
          '<div>' +
            '<div class="flow-step-head"><span class="flow-step-num">02</span><span class="flow-step-title">' + esc(L.flowStep2Title) + '</span><svg class="ab-route" viewBox="0 0 92 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><g class="ab-fast"><path class="branch" opacity=".72" d="M4 14H31C56 14 47 4 72 4H87"/><path class="ab-line" d="M4 14H31C56 14 47 4 72 4H87"/><circle cx="87" cy="4" r="2.7" fill="currentColor"/></g><g class="ab-ai"><path class="branch" opacity=".72" d="M4 14H31C56 14 47 24 72 24H87"/><path class="ab-line" d="M4 14H31C56 14 47 24 72 24H87"/><circle cx="87" cy="24" r="2.7" fill="currentColor"/></g><path d="M4 14H31" stroke="var(--text-3)" stroke-width="2.2"/><circle cx="4" cy="14" r="2.7" fill="var(--text-3)" stroke="var(--text-3)"/></svg></div>' +
            '<p class="flow-step-desc">' + esc(L.flowStep2Desc) + '</p>' +
          '</div>' +
          '<div class="flow-body">' +
            '<div class="flow-bar-group">' +
              '<div class="flow-bar-meta"><span class="flow-bar-lbl">' + esc(decisionOn ? L.funnelDistillLbl : L.funnelDistillLblTwoLayer) + '</span><span class="flow-bar-val num">' + esc(L.flowDistillFlow(fmtUnifiedTok(rawTokRaw), fmtUnifiedTok(distillTok))) + '</span></div>' +
              '<div class="flow-bar-track"><div class="flow-bar-fill is-green" style="width:' + (hasData ? Math.max(3, pctDistill).toFixed(1) : '0') + '%"></div></div>' +
            '</div>' +
            '<div class="flow-divider"></div>' +
            '<details class="ab-routes"><summary><span class="ab-route-key">' + (isZh ? ('分流明细 · 直通 ' + detCallPct.toFixed(0) + '%') : ('Routing · ' + detCallPct.toFixed(0) + '% fast-path')) + '</span><span class="flow-bar-track is-split">' +
              '<span class="flow-bar-fill is-green" style="width:' + detCallPct.toFixed(1) + '%"></span>' +
              '<span class="flow-bar-fill ' + (decisionOn ? 'is-ai' : 'is-warn') + '" style="width:' + stage3Pct.toFixed(1) + '%"></span>' +
            '</span></summary>' +
            '<div class="flow-route-list">' +
              '<div class="flow-route-item">' +
                '<span class="flow-route-k"><span class="flow-route-dot" style="background:var(--emerald);"></span>' + esc(L.flowDetRouteLbl) + '</span>' +
                '<span class="flow-route-v num">' + detCalls + unitTurn + '<span class="flow-route-sub">' + detCallPct.toFixed(1) + '%</span></span>' +
              '</div>' +
              '<div class="flow-route-item">' +
                '<span class="flow-route-k"><span class="flow-route-dot" style="background:' + (decisionOn ? 'var(--indigo)' : 'var(--amber)') + ';"></span>' + esc(decisionOn ? L.funnelDecLbl : L.funnelDecLblTwoLayer) + '</span>' +
                '<span class="flow-route-v num">' + stage3Calls + unitTurn + stage3Sub + '</span>' +
              '</div>' +
            '</div></details>' +
          '</div>' +
          '<div class="flow-callout num"><span>' + L.flowStep2Callout(filteredPct) + '</span></div>' +
        '</div>';

      const stage3Html =
        '<div class="flow-stage is-final">' +
          '<div>' +
            '<div class="flow-step-head"><span class="flow-step-num">03</span><span class="flow-step-title">' + esc(L.flowStep3Title) + '</span><svg class="ab-route" viewBox="0 0 92 28" aria-hidden="true" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"><circle cx="3" cy="14" r="1.6"/><path d="M3 14 C38 14 34 14 63 14 H68" opacity=".34"/><path class="ab-line" d="M3 14 C38 14 34 14 63 14 H68"/><rect x="68" y="5" width="21" height="18" rx="4"/><path d="m74 14 3 3 6-6"/></svg></div>' +
            '<p class="flow-step-desc">' + esc(L.flowStep3Desc) + '</p>' +
          '</div>' +
          '<div class="flow-body">' +
            '<div class="flow-final-hero">' +
              '<div class="flow-final-num num">' + fmtUnifiedTok(retTok) + '<span class="flow-final-unit">tokens</span></div>' +
              '<span class="badge badge-green num">' + esc(L.flowFinalPctBadge(pctRet.toFixed(1))) + '</span>' +
            '</div>' +
            '<div class="flow-bar-group">' +
              '<div class="flow-bar-meta"><span class="flow-bar-lbl">' + esc(L.flowRawCompareLbl) + '</span><span class="flow-bar-val num">' + fmtUnifiedTok(rawTokRaw) + '</span></div>' +
              '<div class="flow-bar-track"><div class="flow-bar-fill is-base" style="width:' + (hasData ? '100' : '0') + '%"></div></div>' +
            '</div>' +
            '<div class="flow-bar-group">' +
              '<div class="flow-bar-meta"><span class="flow-bar-lbl">' + esc(L.flowFinalCompareLbl) + '</span><span class="flow-bar-val num">' + fmtUnifiedTok(retTok) + '</span></div>' +
              '<div class="flow-bar-track"><div class="flow-bar-fill is-green" style="width:' + (hasData ? Math.max(2, pctRet).toFixed(1) : '0') + '%"></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="flow-callout num"><span>' + L.flowStep3Callout(s.payloadReductionPct.toFixed(1), fmtGroupedInt(avgRet)) + '</span></div>' +
        '</div>';

      
      const shown=host.querySelector('.ab-routes')?.open;
      const focused=host.querySelector('.ab-routes summary')===document.activeElement;
      host.classList.toggle('ab-two-layer',!decisionOn);
      host.innerHTML = stage1Html + arrowSvg + stage2Html + arrowSvg + stage3Html;
      if(shown)host.querySelector('.ab-routes').open=true;
      if(focused)host.querySelector('.ab-routes summary').focus({preventScroll:true});
    }

    function renderDistillDistributionChart(s) {
      const L = t();
      const P = getChartPalette();
      const series = (latestSeries || []).slice(-15);
      const host = document.getElementById('distill-svg-host');
      const tooltip = document.getElementById('distill-tooltip');
      const legendEl = document.getElementById('distill-legend');
      const avgPill = document.getElementById('val-distill-avg-pill');

      document.getElementById('distill-chart-title').textContent = L.distillChartTitle;
      document.getElementById('distill-chart-sub').textContent = L.distillChartSub;
      if (legendEl) {
        legendEl.innerHTML =
          '<span class="legend-item"><span class="legend-bar" style="background:' + P.ringStroke + ';"></span>' + L.legendDecisionTok + '</span>' +
          '<span class="legend-item"><span class="legend-dot" style="background:' + P.callBar + ';"></span>' + L.legendDecisionCalls + '</span>';
      }

      if (avgPill && s) {
        const avgVal = Math.round(Number(s.avgDistillTokens) || 0);
        const totalDecCalls = Math.max(0, Number(s.totalDecisionCalls) || 0);
        if (totalDecCalls > 0) {
          avgPill.className = 'badge badge-green num';
          avgPill.textContent = L.distillAvgPill(fmtGroupedInt(avgVal), fmtGroupedInt(totalDecCalls));
          avgPill.classList.remove('hidden');
        } else {
          avgPill.classList.add('hidden');
        }
      }

      const hasAny = series.some((p) => (p.decisionCalls || 0) > 0 || (p.decisionInputTokens || 0) > 0);
      if (!hasAny) {
        host.innerHTML = '<div style="padding:62px 12px;text-align:center;color:var(--muted);font-size:12.5px;">' + L.distillNoCalls + '</div>';
        return;
      }

      const W = Math.max(315,Math.min(740,host.clientWidth || 560)), H = W < 430 ? 176 : 204, padL = 46, padR = 36, padT = 16, padB = 26;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const n = Math.max(series.length, 1);
      const stepX = plotW / n;
      const barW = Math.max(2, Math.min(20, stepX * 0.54));

      const rawMaxTok = Math.max(1000, ...series.map((p) => p.decisionInputTokens || 0));
      const tokStep = rawMaxTok >= 50000 ? 10000 : (rawMaxTok >= 10000 ? 5000 : 1000);
      const yMaxTok = Math.ceil(rawMaxTok / tokStep) * tokStep;
      const rawMaxCalls = Math.max(4, ...series.map((p) => p.decisionCalls || 0));
      const callStep = rawMaxCalls >= 50 ? 10 : (rawMaxCalls >= 16 ? 4 : 2);
      const yMaxCalls = Math.ceil(rawMaxCalls / callStep) * callStep;

      const yForTok = (v) => padT + plotH - (Math.max(0, Math.min(yMaxTok, v)) / yMaxTok) * plotH;
      const yForCalls = (c) => padT + plotH - (Math.max(0, Math.min(yMaxCalls, c)) / yMaxCalls) * plotH;
      const fmtTokAxis = (v) => {
        if (v <= 0) return '0';
        if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M';
        if (v >= 1000) return (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + 'k';
        return String(v);
      };

      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
      [0, 0.5, 1].forEach((ratio) => {
        const tv = yMaxTok * ratio;
        const cv = Math.round(yMaxCalls * ratio);
        const y = padT + plotH - ratio * plotH;
        svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
        svg += '<text x="' + (padL - 7) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + fmtTokAxis(tv) + '</text>';
        svg += '<text x="' + (W - padR + 7) + '" y="' + (y + 4) + '" text-anchor="start" font-size="10" fill="' + P.callBar + '" font-family="ui-monospace,monospace">' + cv + '</text>';
      });

      const linePts = [];
      series.forEach((p, idx) => {
        const cx = padL + stepX * idx + stepX / 2;
        const tok = p.decisionInputTokens || 0;
        const calls = p.decisionCalls || 0;
        if (tok > 0) {
          const y = yForTok(tok);
          const h = Math.max(4, padT + plotH - y);
          svg += '<rect x="' + (cx - barW / 2) + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="3.5" fill="' + P.ringStroke + '" opacity="0.82"/>';
        } else {
          svg += '<rect x="' + (cx - barW / 2) + '" y="' + (padT + plotH - 3) + '" width="' + barW + '" height="3" rx="1.5" fill="' + P.emptyBar + '"/>';
        }
        linePts.push({ x: cx, y: yForCalls(calls), active: calls > 0 });
        if (idx === n - 1 || (idx % Math.max(2,Math.ceil(47 / stepX)) === 0 && (n - 1 - idx)*stepX > 40)) {
          svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="' + (idx === n - 1 ? P.tickActive : P.tick) + '" font-family="ui-monospace,monospace">' + p.label + '</text>';
        }
      });

      if (linePts.length > 1) {
        const d = linePts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)).join(' ');
        svg += '<path d="' + d + '" fill="none" stroke="' + P.callBar + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      linePts.forEach((pt) => {
        if (pt.active) {
          svg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="3.4" fill="' + P.dotFill + '" stroke="' + P.callBar + '" stroke-width="2"/>';
        }
      });
      series.forEach((_, idx) => {
        svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (padL + stepX * idx) + '" y="' + padT + '" width="' + stepX + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
      });
      svg += '</svg>';
      host.innerHTML = svg;

      attachChartHover(host, tooltip, series.length, (idx) => {
        const p = series[idx];
        if (!p) return '';
        const tok = p.decisionInputTokens || 0;
        const calls = p.decisionCalls || 0;
        return '<div style="font-weight:600;margin-bottom:2px;">' + p.date + '</div>' +
          '<div>' + L.legendDecisionTok + ': <b>' + fmtGroupedInt(tok) + '</b></div>' +
          '<div>' + L.legendDecisionCalls + ': <b>' + calls + '</b>' + (calls > 0 ? (' · ' + fmtGroupedInt(p.avgDistillTokens) + (lang === 'zh-CN' ? ' tokens/次' : ' tokens/call')) : '') + '</div>';
      });
    }

    function renderTurnsAndStatusCard(s) {
      const L = t();
      const b = s.statusBuckets || { completed: s.totalCalls, earlyStop: 0, verificationFailed: 0, otherError: 0 };
      const total = Math.max(1, s.totalCalls);
      document.getElementById('lbl-status-total').textContent = s.totalCalls + ' calls';
      const segs = [
        { key: 'completed', label: L.statusCompleted, count: b.completed, color: '#10b981' },
        { key: 'earlyStop', label: L.statusEarlyStop, count: b.earlyStop, color: '#3b82f6' },
        { key: 'verifyFail', label: L.statusVerifyFail, count: b.verificationFailed, color: '#f59e0b' },
        { key: 'other', label: L.statusOther, count: b.otherError, color: '#94a3b8' },
      ];
      const barsHost = document.getElementById('status-bars-host');
      if (barsHost) {
        barsHost.innerHTML = segs.map((x) => {
          const pct = (x.count / total) * 100;
          const barW = x.count > 0 ? Math.max(2, pct) : 0;
          return '<div class="outcome-row">' +
            '<div class="outcome-meta">' +
              '<span class="outcome-lbl"><span class="legend-dot" style="background:' + x.color + ';"></span>' + esc(x.label) + '</span>' +
              '<span class="outcome-val"><span class="outcome-count">' + x.count + '</span><span class="outcome-pct">' + pct.toFixed(1) + '%</span></span>' +
            '</div>' +
            '<div class="outcome-track"><div class="outcome-fill" style="width:' + barW.toFixed(1) + '%;background:' + x.color + ';"></div></div>' +
          '</div>';
        }).join('');
      }

      const footerEl = document.getElementById('lbl-status-footer');
      if (footerEl) footerEl.textContent = L.statusFooter(s.avgLatencyMs, s.successRatePct);
      const receiptPill = document.getElementById('val-receipt-pill');
      if (receiptPill) {
        const avgRet = s.avgReturnedTokens ?? Math.round((s.totalReturnedBytes || 0) / 4 / Math.max(1, s.totalCalls || 1));
        receiptPill.className = 'badge num ' + (avgRet <= 1500 ? 'badge-green' : 'badge-amber');
        receiptPill.textContent = L.receiptPill(fmtGroupedInt(avgRet));
      }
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

      // Hero Left 1/4: Total Saved Tokens Odometer + Cost Anchor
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

      // Pillar 1: Local DOM Distillation (consistent 1-decimal precision on both headline and ring)
      animateKpiValue('payload-pct', s.payloadReductionPct, 2600, (v) => {
        const pctStr = v.toFixed(1) + '%';
        document.getElementById('val-reduction-pct').textContent = pctStr;
        document.getElementById('ring-payload').innerHTML = renderRingSvg(v, 62, 6, pctStr, '');
      }, animateNumbers);
      animateKpiValue('saved-bytes', s.totalSavedBytes, 2600, (v) => {
        document.getElementById('sub-saved-bytes').textContent = L.kpiSavedBytes(fmtBytes(Math.round(v)));
      }, animateNumbers);
      document.getElementById('sub-kpi-payload').textContent = L.kpiPayloadSub(fmtBytes(s.totalRawSnapshotBytes), fmtBytes(s.totalReturnedBytes));

      // Pillar 2: Multi-Step Round Compression
      animateKpiValue('saved-turns', s.savedMainModelTurns, 2600, (v) => {
        document.getElementById('val-saved-turns').textContent = Math.round(v) + (L.kpiTurnsUnit ? ' ' + L.kpiTurnsUnit : '');
      }, animateNumbers);
      animateKpiValue('turns-pct', s.turnsReductionPct, 2600, (v) => {
        document.getElementById('val-turns-pct').textContent = '-' + Math.round(v) + '%';
      }, animateNumbers);
      document.getElementById('sub-kpi-turns').textContent = L.kpiTurnsSub(s.savedMainModelTurns || 0, (s.multiStepCalls ?? s.totalCalls) || 0, s.baselineTurns || 0);
      document.getElementById('spark-turns').innerHTML =
        '<svg viewBox="0 0 92 36" preserveAspectRatio="none" width="100%" height="36" aria-hidden="true"><path d="M2 10H90" opacity=".33" stroke-width="5" stroke-linecap="round"/><path d="M2 25H' + (2 + 88 * Math.max(0,1-Number(s.turnsReductionPct || 0)/100)) + '" stroke-width="5" stroke-linecap="round"/></svg>';

      // Pillar 3: Deterministic Fast-Path (0-AI) + transparent Decision Model disclosure
      const detRate = Number(s.deterministicRatePct) || 0;
      animateKpiValue('det-rate', detRate, 2600, (v) => {
        document.getElementById('val-det-rate').textContent = v.toFixed(1) + '%';
      }, animateNumbers);
      document.getElementById('val-det-steps-badge').textContent = L.kpiFastpathSteps(s.deterministicSteps || 0, s.totalSteps || 0);
      const barDetEl = document.getElementById('bar-det-pct');
      const barAiEl = document.getElementById('bar-ai-pct');
      if (barDetEl) barDetEl.style.width = Math.max(0, Math.min(100, detRate)).toFixed(1) + '%';
      if (barAiEl) barAiEl.style.width = Math.max(0, Math.min(100, 100 - detRate)).toFixed(1) + '%';
      document.getElementById('sub-kpi-fastpath').textContent = decisionOn
        ? L.kpiFastpathSub(fmtGroupedInt(s.deterministicSteps || 0))
        : L.kpiFastpathSubTwoLayer;

      // Adaptive Row 4 layout (3-layer: 2 columns; 2-layer: full-width status card)
      const cardDistillChart = document.getElementById('card-distill-chart');
      const rowDistillTurns = document.getElementById('row-distill-turns');
      if (cardDistillChart) cardDistillChart.classList.toggle('hidden', !decisionOn);
      if (rowDistillTurns) rowDistillTurns.style.gridTemplateColumns = decisionOn ? '' : '1fr';

      renderValueFunnels(s);
      renderTrendChart();
      if (decisionOn) {
        renderDistillDistributionChart(s);
      }
      renderTurnsAndStatusCard(s);

      if (env) {
        const keyMask = env.provider === 'google' ? env.keys.geminiApiKey : env.keys.jevApiKey;
        const providerText = env.provider + ' / ' + env.model;
        const keyText = env.hasProviderKey ? L.envKeyOk(keyMask || '****') : L.envKeyNo;
        const providerHtml = decisionOn
          ? ('<div class="env-bar-item"><div class="env-bar-k">' + L.envProvider + '</div><div class="env-bar-v mono" title="' + esc(providerText) + '">' + esc(providerText) + '</div></div>' +
             '<div class="env-bar-item"><div class="env-bar-k">' + L.envKey + '</div><div class="env-bar-v" title="' + esc(keyText) + '">' + (env.hasProviderKey ? ('<span style="color:#059669;">● </span>' + esc(keyText)) : esc(keyText)) + '</div></div>')
          : ('<div class="env-bar-item"><div class="env-bar-k">' + L.envProvider + '</div><div class="env-bar-v" title="' + esc(L.envDecisionDisabled) + '"><span style="color:#059669;">● </span>' + esc(L.envDecisionDisabled) + '</div></div>' +
             '<div class="env-bar-item"><div class="env-bar-k">' + L.envKey + '</div><div class="env-bar-v"><span style="color:#059669;">● </span>' + (lang === 'zh-CN' ? '免密钥' : 'Zero-key') + '</div></div>');
        document.getElementById('env-summary-list').innerHTML =
          providerHtml +
          '<div class="env-bar-item"><div class="env-bar-k">' + L.envBrowser + '</div><div class="env-bar-v" title="' + esc(env.browserLabel) + '">' + esc(env.browserLabel) + '</div></div>';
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

      renderBreakdownTable();
      renderRecentTraces();
      renderMilestoneBanner();
    }

    function renderMilestoneBanner() {
      const banner = document.getElementById('milestone-banner');
      if (!banner) return;
      const m = latestAllTimeMilestones || (latestStats ? {
        savedTokens: latestStats.estimatedSavedMainTokens || 0,
        deterministicSteps: latestStats.deterministicSteps || 0,
      } : null);
      if (!m) {
        banner.classList.add('hidden');
        return;
      }
      const dismissed = Array.isArray(dismissedMilestones) ? dismissedMilestones : [];
      let milestoneId = '';
      if ((m.savedTokens || 0) >= 100000 && !dismissed.includes('tokens_100k')) {
        milestoneId = 'tokens_100k';
      } else if ((m.deterministicSteps || 0) >= 10 && !dismissed.includes('det_10')) {
        milestoneId = 'det_10';
      }
      if (!milestoneId) {
        banner.classList.add('hidden');
        return;
      }
      const L = t();
      banner.dataset.milestoneId = milestoneId;
      if (milestoneId === 'tokens_100k') {
        document.getElementById('lbl-milestone-title').textContent = L.milestoneTokensTitle;
        document.getElementById('lbl-milestone-desc').textContent = L.milestoneTokensDesc(fmtHeroTokens(m.savedTokens));
      } else {
        document.getElementById('lbl-milestone-title').textContent = L.milestoneDetTitle;
        document.getElementById('lbl-milestone-desc').textContent = L.milestoneDetDesc(String(m.deterministicSteps));
      }
      document.getElementById('btn-milestone-share').textContent = L.btnMilestoneShare;
      document.getElementById('btn-milestone-dismiss').textContent = L.btnMilestoneDismiss;
      banner.classList.remove('hidden');
    }

    function renderGuideView() {
      const host = document.getElementById('view-guide');
      if (!host) return;
      const isZh = lang === 'zh-CN';
      const tx = (zh, en) => (isZh ? zh : en);
      const defs =
        '<defs>' +
          '<marker id="gd-arr-mint" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" class="gd-arr-mint"/></marker>' +
          '<marker id="gd-arr-amber" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" class="gd-arr-amber"/></marker>' +
          '<marker id="gd-arr-indigo" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" class="gd-arr-indigo"/></marker>' +
          '<marker id="gd-arr-muted" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" class="gd-arr-muted"/></marker>' +
        '</defs>';

      const diagramCompare =
        '<div class="gd-canvas">' +
          '<svg role="img" viewBox="0 0 840 278" text-anchor="middle" xmlns="http://www.w3.org/2000/svg" aria-label="' + tx('传统浏览器 MCP 5 轮重载快照与 AirBrowse 1 轮本地闭环对比', 'Comparison of traditional 5-turn browser MCP vs AirBrowse 1-turn local loop') + '">' +
            defs +
            '<text class="gd-band-tag is-warn" x="24" y="28" text-anchor="start">' + tx('传统浏览器 MCP · 每次操作往返一次', 'TRADITIONAL BROWSER MCP · 1 TURN PER STEP') + '</text>' +
            '<g class="gd-node is-muted" transform="translate(24 42)"><rect width="152" height="62" rx="10"/><text x="76" y="27">' + tx('主 AI', 'Main AI') + '</text><text class="sub" x="76" y="46">' + tx('5 轮往返 · 上下文膨胀', '5 turns · context bloats') + '</text></g>' +
            '<g class="gd-node is-muted" transform="translate(476 42)"><rect width="166" height="62" rx="10"/><text x="83" y="27">' + tx('浏览器', 'Browser') + '</text><text class="sub" x="83" y="46">' + tx('整页原始 HTML / DOM', 'Full raw HTML / DOM') + '</text></g>' +
            '<path class="gd-line is-amber gd-flow-slow" d="M176 58 H472" marker-end="url(#gd-arr-amber)"/>' +
            '<path class="gd-line is-amber gd-flow-rev" d="M476 86 H180" marker-end="url(#gd-arr-amber)"/>' +
            '<rect class="gd-chip-warn" x="246" y="45" width="160" height="22" rx="11"/><text class="gd-tag is-amber" x="326" y="60">' + tx('×5 轮逐步点击与读取', '×5 step-by-step calls') + '</text>' +
            '<text class="gd-tag is-amber" x="326" y="104">' + tx('每轮回传 ~120 KB 原始快照', '~120 KB raw snapshot / turn') + '</text>' +
            '<g class="gd-stat is-warn" transform="translate(664 44)"><rect width="152" height="58" rx="10"/><text x="76" y="26">~600 KB</text><text class="sub" x="76" y="45">' + tx('5 轮累计输入载荷', '5 turns total input') + '</text></g>' +
            '<line class="gd-sep" x1="24" y1="132" x2="816" y2="132"/>' +
            '<text class="gd-band-tag is-mint" x="24" y="158" text-anchor="start">' + tx('AirBrowse · 多步合并下发 + 本地闭环执行', 'AIRBROWSE · BATCHED INTENT + LOCAL EXECUTION LOOP') + '</text>' +
            '<g class="gd-node is-main" transform="translate(24 174)"><rect width="152" height="68" rx="10"/><text x="76" y="29">' + tx('主 AI', 'Main AI') + '</text><text class="sub" x="76" y="49">browser_run_steps</text></g>' +
            '<g class="gd-node is-main gd-pulse" transform="translate(274 174)"><rect width="194" height="68" rx="10"/><text x="97" y="28">' + tx('AirBrowse 本地引擎', 'AirBrowse Engine') + '</text><text class="sub" x="97" y="48">' + tx('本地 DOM 蒸馏 · 连续执行 5 步', 'DOM distill · 5 local steps') + '</text></g>' +
            '<g class="gd-node" transform="translate(526 174)"><rect width="116" height="68" rx="10"/><text x="58" y="29">' + tx('浏览器', 'Browser') + '</text><text class="sub" x="58" y="49">' + tx('本地闭环', 'Local loop') + '</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M176 193 H270" marker-end="url(#gd-arr-mint)"/>' +
            '<path class="gd-line is-mint gd-flow-rev" d="M274 224 H180" marker-end="url(#gd-arr-mint)"/>' +
            '<path class="gd-line is-mint gd-flow" d="M468 193 H522" marker-end="url(#gd-arr-mint)"/>' +
            '<path class="gd-line is-mint gd-flow-rev" d="M526 224 H472" marker-end="url(#gd-arr-mint)"/>' +
            '<text class="gd-tag is-mint" x="224" y="185">' + tx('1 次下发', '1 call') + '</text>' +
            '<text class="gd-tag is-mint" x="224" y="242">' + tx('< 2 KB 回执', '< 2 KB receipt') + '</text>' +
            '<text class="gd-tag is-quiet" x="497" y="258">' + tx('本地 5 步', '5 steps') + '</text>' +
            '<g class="gd-stat is-mint" transform="translate(664 176)"><rect width="152" height="64" rx="10"/><text x="76" y="28">' + tx('省 95%–99%', '95%–99% Saved') + '</text><text class="sub" x="76" y="48">' + tx('5 轮压缩为 1 轮', '5 turns → 1 turn') + '</text></g>' +
          '</svg>' +
        '</div>';

      const diagramRouting =
        '<div class="gd-canvas">' +
          '<svg role="img" viewBox="0 0 840 296" text-anchor="middle" xmlns="http://www.w3.org/2000/svg" aria-label="' + tx('本地 DOM 蒸馏、确定性直通（零 AI）、判断型 AI 兜底与存疑交回三层分流图', 'Local DOM distillation and 3-layer deterministic, Decision AI, and handoff routing') + '">' +
            defs +
            '<g class="gd-node is-muted" transform="translate(20 34)"><rect width="132" height="62" rx="10"/><text x="66" y="27">' + tx('原始 DOM', 'Raw DOM') + '</text><text class="sub" x="66" y="46">' + tx('~120 KB 快照', '~120 KB page') + '</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M152 65 H192" marker-end="url(#gd-arr-mint)"/>' +
            '<g class="gd-node is-main" transform="translate(196 34)"><rect width="166" height="62" rx="10"/><text x="83" y="27">' + tx('本地 DOM 蒸馏', 'DOM Distillation') + '</text><text class="sub" x="83" y="46">' + tx('剔除噪音 · 提取交互候选', 'Strip noise · candidates') + '</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M362 65 H436" marker-end="url(#gd-arr-mint)"/>' +
            '<text class="gd-tag is-mint" x="399" y="54">' + tx('规则唯一命中', 'Unique match') + '</text>' +
            '<g class="gd-node is-main" transform="translate(440 34)"><rect width="174" height="62" rx="10"/><text x="87" y="27">' + tx('确定性直通（零 AI）', 'Deterministic (0-AI)') + '</text><text class="sub" x="87" y="46">' + tx('毫秒级命中 · 0 tokens', 'Millisecond · 0 tokens') + '</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M614 65 H654" marker-end="url(#gd-arr-mint)"/>' +
            '<g class="gd-node is-main" transform="translate(658 34)"><rect width="162" height="62" rx="10"/><text x="81" y="27">' + tx('执行与状态校验', 'Execute & Verify') + '</text><text class="sub" x="81" y="46">' + tx('点击 / 填写 / 断言', 'Click · type · assert') + '</text></g>' +
            '<path class="gd-line is-indigo gd-flow-slow" d="M279 96 V196 Q279 208 291 208 H326" marker-end="url(#gd-arr-indigo)"/>' +
            '<text class="gd-tag is-indigo" x="268" y="156" text-anchor="end">' + tx('规则未命中 / 同名歧义', 'Ambiguous / no match') + '</text>' +
            '<g class="gd-node is-indigo" transform="translate(330 174)"><rect width="200" height="68" rx="10"/><text x="100" y="28">' + tx('判断型 AI（可选兜底）', 'Decision AI (Optional)') + '</text><text class="sub" x="100" y="48">' + tx('仅选索引 · 零输出 tokens', 'Index-only · 0 output tokens') + '</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M530 194 H714 Q726 194 726 182 V100" marker-end="url(#gd-arr-mint)"/>' +
            '<text class="gd-tag is-mint" x="626" y="185">' + tx('置信度与分差通过', 'Thresholds passed') + '</text>' +
            '<path class="gd-line is-amber gd-flow-slow" d="M530 226 H654" marker-end="url(#gd-arr-amber)"/>' +
            '<text class="gd-tag is-amber" x="592" y="246">' + tx('存疑 / 关闭 AI', 'Low conf / off') + '</text>' +
            '<g class="gd-node is-warn" transform="translate(658 196)"><rect width="162" height="62" rx="10"/><text x="81" y="27">' + tx('存疑交回主 AI', 'Ambiguity Handoff') + '</text><text class="sub" x="81" y="46">' + tx('附候选清单 · 绝不盲点', 'Candidates · no misclick') + '</text></g>' +
            '<g class="gd-badge-row" transform="translate(20 264)">' +
              '<text class="gd-foot-note" x="0" y="14" text-anchor="start">' + tx('主干为默认零 AI 快速路径；仅遇歧义时进入判断型 AI，仍无把握则安全交回主 AI。', 'Mint path is the default 0-AI fast-path; Decision AI runs only on ambiguity, with safe handoff when uncertain.') + '</text>' +
            '</g>' +
          '</svg>' +
        '</div>';

      const diagramPrivacy =
        '<div class="gd-canvas">' +
          '<svg role="img" viewBox="0 0 840 218" text-anchor="middle" xmlns="http://www.w3.org/2000/svg" aria-label="' + tx('AirBrowse 127.0.0.1 本机回环隐私边界示意图', 'AirBrowse 127.0.0.1 local loopback privacy boundary diagram') + '">' +
            defs +
            '<rect class="gd-boundary" x="16" y="14" width="808" height="190" rx="14"/>' +
            '<text class="gd-band-tag is-mint" x="34" y="38" text-anchor="start">' + tx('本机回环边界 · 127.0.0.1 Loopback · 零云端中转', 'LOCAL LOOPBACK PERIMETER · 127.0.0.1 · ZERO CLOUD RELAY') + '</text>' +
            '<g class="gd-node" transform="translate(38 66)"><rect width="184" height="68" rx="10"/><text x="92" y="28">' + tx('主 AI 客户端', 'Main AI Client') + '</text><text class="sub" x="92" y="48">Claude / Cursor / Codex</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M222 89 H304" marker-end="url(#gd-arr-mint)"/>' +
            '<path class="gd-line is-mint gd-flow-rev" d="M308 112 H226" marker-end="url(#gd-arr-mint)"/>' +
            '<text class="gd-tag is-quiet" x="265" y="81">MCP stdio</text>' +
            '<g class="gd-node is-main" transform="translate(308 66)"><rect width="204" height="68" rx="10"/><text x="102" y="28">' + tx('AirBrowse 本地引擎', 'AirBrowse Local Engine') + '</text><text class="sub" x="102" y="48">' + tx('仅记录纯数值与脱敏域名', 'Numeric stats & hostnames only') + '</text></g>' +
            '<path class="gd-line is-mint gd-flow" d="M512 86 H552 Q564 86 564 74 V74 Q564 64 576 64 H606" marker-end="url(#gd-arr-mint)"/>' +
            '<path class="gd-line is-mint gd-flow" d="M512 114 H552 Q564 114 564 126 V126 Q564 136 576 136 H606" marker-end="url(#gd-arr-mint)"/>' +
            '<text class="gd-tag is-quiet" x="564" y="54">CDP</text>' +
            '<text class="gd-tag is-mint" x="564" y="154">:19384</text>' +
            '<g class="gd-node" transform="translate(610 42)"><rect width="192" height="48" rx="9"/><text x="96" y="21">' + tx('独立浏览器', 'Managed Browser') + '</text><text class="sub" x="96" y="38">' + tx('隔离 Profile · 自动启动', 'Isolated profile') + '</text></g>' +
            '<g class="gd-node is-main" transform="translate(610 106)"><rect width="192" height="48" rx="9"/><text x="96" y="21">' + tx('日常浏览器（伴侣插件）', 'Daily Browser (Extension)') + '</text><text class="sub" x="96" y="38">' + tx('复用登录态 · 仅连本机', 'Existing tabs · localhost only') + '</text></g>' +
            '<text class="gd-foot-note" x="420" y="188">' + tx('不落盘网页正文  ·  不上传 Cookie / 登录态  ·  不记录完整带参 URL', 'Never stores page text  ·  Never uploads cookies  ·  Never logs full query URLs') + '</text>' +
          '</svg>' +
        '</div>';

      const headerHtml =
        '<h1 class="guide-main-title">' + tx('AirBrowse 产品说明', 'AirBrowse Product Guide') + '</h1>';

      host.innerHTML = headerHtml +
        '<div class="card guide-card guide-full guide-hero">' +
          '<span class="guide-pill">' + tx('核心架构', 'Architecture') + '</span>' +
          '<h2>' + tx('主 AI 只管思考，机械活交给本地引擎', 'Main AI Thinks, Local Engine Acts') + '</h2>' +
          '<p class="guide-lead">' + tx(
            '用传统浏览器 MCP 操作网页，每点一次按钮都要把整页原始 HTML 发给主 AI 重看一遍。AirBrowse 在主 AI 和浏览器之间增加了一层 <strong>本地执行引擎</strong>：主 AI 只需一次性下发目标，DOM 蒸馏、多步执行与状态校验全部在本地闭环完成，只把精简回执交回给主 AI。',
            'Traditional browser MCPs force your Main AI to re-read raw page HTML on every single click. AirBrowse places a <strong>Local Execution Engine</strong> between your Main AI and the browser: your Main AI sends the intent once, while DOM distillation, multi-step execution, and verification run locally—returning only a compact receipt.'
          ) + '</p>' +
          '<div class="guide-hero-metrics">' +
            '<span><strong>95%–99%</strong> ' + tx('主 AI 载荷压缩', 'Payload reduction') + '</span>' +
            '<span><strong>5 → 1</strong> ' + tx('多步轮次合并', 'Turns compressed') + '</span>' +
            '<span><strong>127.0.0.1</strong> ' + tx('100% 本地回环', '100% local loopback') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="card guide-card guide-full">' +
          '<span class="guide-pill">' + tx('工作原理 · 对比', 'How It Works · Comparison') + '</span>' +
          '<h3>' + tx('传统浏览器 MCP vs AirBrowse：从 5 轮重载快照到 1 轮精简回执', 'Traditional Browser MCP vs AirBrowse: 5 Heavy Turns to 1 Compact Receipt') + '</h3>' +
          '<p class="guide-desc">' + tx(
            '传统方式每步都要把上百 KB 的原始快照塞回主 AI，轮次越多历史上下文越重；AirBrowse 通过 <code>browser_run_steps</code> 一次下发整段目标，在本地跑完所有步骤后仅返回不到 2 KB 的结构化回执。',
            'Traditional tools push hundreds of KB of raw snapshots back to your Main AI on every turn, snowballing context history. AirBrowse batches the goal via <code>browser_run_steps</code>, runs all steps locally, and returns a receipt under 2 KB.'
          ) + '</p>' +
          diagramCompare +
        '</div>' +
        '<div class="card guide-card guide-full">' +
          '<span class="guide-pill">' + tx('核心引擎 · 蒸馏与三层分流', 'Core Engine · Distillation & 3-Layer Routing') + '</span>' +
          '<h3>' + tx('本地 DOM 蒸馏 + 确定性直通（零 AI）+ 判断型 AI 兜底', 'Local DOM Distillation + Deterministic Fast-Path (0-AI) + Decision AI Fallback') + '</h3>' +
          '<p class="guide-desc">' + tx(
            '先在浏览器内完成 <strong>本地 DOM 蒸馏</strong>，剔除广告、样式与非交互节点；明确控件走 <strong>确定性直通（零 AI）</strong> 毫秒级执行，不消耗任何 tokens；仅遇同名或模糊控件时才调用可选的 <strong>判断型 AI</strong>（仅选索引、零输出 tokens），置信度仍不足时主动 <strong>存疑交回</strong> 主 AI，避免误操作。',
            'First, <strong>Local DOM Distillation</strong> strips ads, styles, and non-interactive nodes inside the browser. Clear controls take the <strong>Deterministic Fast-Path (0-AI)</strong> in milliseconds with zero tokens. Only ambiguous controls route to the optional <strong>Decision AI</strong> (index-only selection, zero output tokens), with <strong>Ambiguity Handoff</strong> back to your Main AI whenever confidence stays low.'
          ) + '</p>' +
          diagramRouting +
        '</div>' +
        '<div class="card guide-card">' +
          '<span class="guide-pill">' + tx('核心场景 1 · 读取网页', 'Scenario 1 · Reading Pages') + '</span>' +
          '<h3>' + tx('读取正文与列表：90%+ 噪音拦在本地', 'Reading Pages: 90%+ DOM Noise Blocked Locally') + '</h3>' +
          '<p class="guide-desc">' + tx(
            '主 AI 请求读取文章正文或表格列表时，AirBrowse 在本地剥离导航、广告、脚本与深层嵌套，仅返回边界可控的精简正文或结构化 JSON，不让网页垃圾污染主 AI 上下文。',
            'When your Main AI reads an article or structured list, AirBrowse strips navigation, ads, scripts, and deep DOM nesting locally—returning bounded clean text or structured JSON.'
          ) + '</p>' +
          '<div class="guide-mini-stat"><span>' + tx('原始页面 ~120 KB', 'Raw page ~120 KB') + '</span><i>→</i><strong>' + tx('精简正文 / JSON < 2 KB', 'Clean text / JSON < 2 KB') + '</strong></div>' +
        '</div>' +
        '<div class="card guide-card">' +
          '<span class="guide-pill">' + tx('核心场景 2 · 多步操作', 'Scenario 2 · Multi-Step Flows') + '</span>' +
          '<h3>' + tx('连续表单与点击：省下主 AI 轮次', 'Multi-Step Flows: Save Main AI Turns') + '</h3>' +
          '<p class="guide-desc">' + tx(
            '打开网页、填写表单、点击提交与结果断言打包为 1 次 <code>browser_run_steps</code> 调用，在本地依次执行并校验，避免 5–10 轮主 AI 往返带来的延迟与 tokens 浪费。',
            'Opening pages, filling forms, clicking submit, and verifying state are packed into a single <code>browser_run_steps</code> call—eliminating 5–10 Main AI round-trips and context bloat.'
          ) + '</p>' +
          '<div class="guide-mini-stat"><span>' + tx('传统 5–10 轮往返', '5–10 round-trips') + '</span><i>→</i><strong>' + tx('AirBrowse 1 轮完成', '1 AirBrowse turn') + '</strong></div>' +
        '</div>' +
        '<div class="card guide-card guide-full">' +
          '<span class="guide-pill">' + tx('本地与隐私 · 零云端中转', 'Local & Privacy · Zero Cloud Relay') + '</span>' +
          '<h3>' + tx('100% 本地运行 · 独立浏览器与伴侣插件均走本机回环', '100% Local Execution · Dedicated Browser & Companion Extension on Loopback') + '</h3>' +
          '<p class="guide-desc">' + tx(
            'AirBrowse 引擎、数据大屏统计与伴侣插件桥接全部运行在你的本机（仅监听 <code>127.0.0.1</code> 回环端口），本地统计仅记录纯数值与脱敏域名，绝不落盘网页正文、Cookie 或完整带参 URL。',
            'The AirBrowse engine, telemetry dashboard, and Companion Extension bridge run strictly on your machine (<code>127.0.0.1</code> loopback only). Local stats store numeric metrics and sanitized hostnames only—never page text, cookies, or full query URLs.'
          ) + '</p>' +
          diagramPrivacy +
        '</div>';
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

    let expandedTraceKey = null;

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
      tbody.innerHTML = rows.map((r, idx) => {
        const rowKey = String(r.ts || '') + '|' + String(r.tool || '') + '|' + String(idx);
        const isExpanded = expandedTraceKey === rowKey;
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
        const mainRow = (
          '<tr class="trace-row-expandable' + (isExpanded ? ' expanded' : '') + '" data-trace-key="' + esc(rowKey) + '" title="' + esc(L.traceExpandHint || '') + '">' +
            '<td class="mono" style="font-size:12px;color:var(--muted);white-space:nowrap;"><span class="trace-chevron">&#9654;</span>' + esc(fmtTraceTime(r.ts)) + '</td>' +
            '<td class="mono" style="font-weight:500;white-space:nowrap;">' + esc(r.tool) + stepsBadge + '</td>' +
            '<td class="mono" style="font-size:12px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(r.domain) + '">' + esc(r.domain) + '</td>' +
            '<td><span class="trace-pill ' + pathCls + '">' + esc(pathText) + '</span></td>' +
            '<td class="right num" style="white-space:nowrap;">' + fmtBytes(r.savedBytes) + ' <span style="color:var(--muted);font-size:11px;">(' + r.reductionPct.toFixed(0) + '%)</span></td>' +
            '<td class="right num" style="color:var(--muted);white-space:nowrap;">' + r.latencyMs + 'ms</td>' +
            '<td class="right"><span class="trace-status ' + st.cls + '">' + esc(st.text) + '</span></td>' +
          '</tr>'
        );
        if (!isExpanded) return mainRow;
        const rawTok = Math.max(0, Math.round(r.estimatedRawTokens || 0));
        const actTok = Math.max(0, Math.round(r.estimatedActualTokens || 0));
        const savedTok = Math.max(0, Math.round(r.estimatedSavedTokens || 0));
        const actPct = rawTok > 0 ? Math.max(2, Math.min(100, Math.round((actTok / rawTok) * 100))) : (actTok > 0 ? 100 : 0);
        const nativePct = rawTok > 0 ? 100 : 0;
        const savedTurnsText = r.savedMainModelTurns > 0 ? ('<span>' + esc(L.traceDetailSavedTurns(r.savedMainModelTurns)) + '</span>') : '';
        const detailRow = (
          '<tr class="trace-detail-row">' +
            '<td colspan="7">' +
              '<div class="trace-compare-box">' +
                '<div class="trace-compare-head">' +
                  '<span class="trace-compare-title">' + esc(L.traceDetailTitle) + '</span>' +
                  '<span class="trace-compare-summary num">' + esc(L.traceDetailSaved(savedTok.toLocaleString(), r.reductionPct.toFixed(1))) + '</span>' +
                '</div>' +
                '<div class="trace-compare-bars">' +
                  '<div class="trace-compare-line">' +
                    '<span class="trace-compare-lbl">' + esc(L.traceDetailNative) + '</span>' +
                    '<span class="trace-compare-track"><span class="trace-compare-fill native" style="width:' + nativePct + '%"></span></span>' +
                    '<span class="trace-compare-val num">' + rawTok.toLocaleString() + ' tokens</span>' +
                  '</div>' +
                  '<div class="trace-compare-line">' +
                    '<span class="trace-compare-lbl">' + esc(L.traceDetailAirbrowse) + '</span>' +
                    '<span class="trace-compare-track"><span class="trace-compare-fill airbrowse" style="width:' + actPct + '%"></span></span>' +
                    '<span class="trace-compare-val num">' + actTok.toLocaleString() + ' tokens</span>' +
                  '</div>' +
                '</div>' +
                '<div class="trace-compare-meta">' +
                  '<span class="mono">' + esc(fmtBytes(r.rawSnapshotBytes || 0)) + ' &rarr; ' + esc(fmtBytes(r.returnedBytes || 0)) + '</span>' +
                  savedTurnsText +
                '</div>' +
              '</div>' +
            '</td>' +
          '</tr>'
        );
        return mainRow + detailRow;
      }).join('');
      tbody.querySelectorAll('.trace-row-expandable').forEach((tr) => {
        tr.onclick = () => {
          const key = tr.dataset.traceKey;
          expandedTraceKey = expandedTraceKey === key ? null : key;
          renderRecentTraces();
        };
      });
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
