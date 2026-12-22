export const DASHBOARD_SCRIPT_SHARE_CARD = `    function exportShareCardPng() {
      const s = latestStats;
      if (!s) return;
      const L = t();
      const isZh = lang === 'zh-CN';
      const isDark = theme === 'dark';
      const W = 1280, H = 860, scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);

      const fontSans = '-apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", "Microsoft YaHei", sans-serif';
      const fontMono = 'ui-monospace, SFMono-Regular, Menlo, monospace';
      const PAD = 32;
      const GAP = 16;

      // Theme palette matching latest Glass Showcase / Dark Gold UI
      const C = isDark ? {
        bg: '#0b0e14',
        card: 'rgba(20, 25, 36, 0.92)',
        cardBorder: 'rgba(148, 163, 184, 0.14)',
        cardShadow: 'rgba(0, 0, 0, 0.35)',
        ink: '#f1f5f9',
        muted: '#94a3b8',
        subtle: '#64748b',
        divider: 'rgba(148, 163, 184, 0.12)',
        chipBg: 'rgba(148, 163, 184, 0.12)',
        chipText: '#cbd5e1',
        greenPillBg: 'rgba(16, 185, 129, 0.16)',
        greenPillText: '#34d399',
        amberPillBg: 'rgba(245, 158, 11, 0.16)',
        amberPillText: '#fbbf24',
        emeraldDeep: '#059669',
        emeraldMid: '#10b981',
        emeraldLight: '#34d399',
        emeraldSoftBg: 'rgba(16, 185, 129, 0.15)',
        emeraldSoftBorder: 'rgba(52, 211, 153, 0.45)',
        orangeText: '#fb923c',
        grid: 'rgba(148, 163, 184, 0.12)',
        track: 'rgba(148, 163, 184, 0.16)',
        indigoBar: 'rgba(129, 140, 248, 0.72)',
        lineGreen: '#34d399',
        dotFill: '#141924',
      } : {
        bg: '#f2f6fb',
        card: 'rgba(255, 255, 255, 0.94)',
        cardBorder: 'rgba(148, 163, 184, 0.22)',
        cardShadow: 'rgba(15, 23, 42, 0.06)',
        ink: '#0f172a',
        muted: '#64748b',
        subtle: '#94a3b8',
        divider: 'rgba(148, 163, 184, 0.20)',
        chipBg: '#eef2f7',
        chipText: '#475569',
        greenPillBg: '#dcfce7',
        greenPillText: '#047857',
        amberPillBg: '#fef3c7',
        amberPillText: '#b45309',
        emeraldDeep: '#047857',
        emeraldMid: '#10b981',
        emeraldLight: '#6ee7b7',
        emeraldSoftBg: '#d1fae5',
        emeraldSoftBorder: '#6ee7b7',
        orangeText: '#ea580c',
        grid: 'rgba(148, 163, 184, 0.22)',
        track: '#e2e8f0',
        indigoBar: 'rgba(99, 102, 241, 0.78)',
        lineGreen: '#059669',
        dotFill: '#ffffff',
      };

      // Ambient aurora mesh background
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      const drawGlow = (cx, cy, r, color) => {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      };
      drawGlow(W * 0.14, H * 0.12, 460, isDark ? 'rgba(16, 185, 129, 0.11)' : 'rgba(16, 185, 129, 0.10)');
      drawGlow(W * 0.86, H * 0.18, 480, isDark ? 'rgba(99, 102, 241, 0.10)' : 'rgba(139, 92, 246, 0.09)');
      drawGlow(W * 0.82, H * 0.86, 440, isDark ? 'rgba(20, 184, 166, 0.09)' : 'rgba(16, 185, 129, 0.10)');

      const drawGlassCard = (x, y, w, h, r) => {
        ctx.save();
        ctx.shadowColor = C.cardShadow;
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 6;
        roundRectPath(ctx, x, y, w, h, r || 16);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.restore();
        roundRectPath(ctx, x, y, w, h, r || 16);
        ctx.strokeStyle = C.cardBorder;
        ctx.lineWidth = 1;
        ctx.stroke();
      };

      const drawPill = (x, y, text, bg, fg, fontStr, h) => {
        const ph = h || 22;
        ctx.font = fontStr || ('600 11.5px ' + fontSans);
        const pw = ctx.measureText(text).width + 16;
        roundRectPath(ctx, x, y, pw, ph, ph / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + 8, y + ph / 2 + 0.5);
        ctx.textBaseline = 'alphabetic';
        return pw;
      };

      const fitText = (text, maxW, fontStr) => {
        ctx.font = fontStr;
        if (ctx.measureText(text).width <= maxW) return text;
        let out = text;
        while (out.length > 3 && ctx.measureText(out + '…').width > maxW) {
          out = out.slice(0, -1);
        }
        return out + '…';
      };

      // ===== HEADER =====
      const drawPane = (ox, oy, sc) => {
        ctx.beginPath();
        ctx.moveTo(ox + (64.5 - 52) * sc, oy + (356.4 - 52) * sc);
        ctx.lineTo(ox + (122.5 - 52) * sc, oy + (189.6 - 52) * sc);
        ctx.quadraticCurveTo(ox + (131 - 52) * sc, oy + (165 - 52) * sc, ox + (154.8 - 52) * sc, oy + (154.6 - 52) * sc);
        ctx.lineTo(ox + (357.2 - 52) * sc, oy + (66.4 - 52) * sc);
        ctx.quadraticCurveTo(ox + (381 - 52) * sc, oy + (56 - 52) * sc, ox + (372.5 - 52) * sc, oy + (80.6 - 52) * sc);
        ctx.lineTo(ox + (314.5 - 52) * sc, oy + (247.4 - 52) * sc);
        ctx.quadraticCurveTo(ox + (306 - 52) * sc, oy + (272 - 52) * sc, ox + (282.2 - 52) * sc, oy + (282.4 - 52) * sc);
        ctx.lineTo(ox + (79.8 - 52) * sc, oy + (370.6 - 52) * sc);
        ctx.quadraticCurveTo(ox + (56 - 52) * sc, oy + (381 - 52) * sc, ox + (64.5 - 52) * sc, oy + (356.4 - 52) * sc);
        ctx.closePath();
      };
      const logoSc = 32 / 408;
      const logoX = PAD, logoY = 20;
      drawPane(logoX, logoY, logoSc);
      ctx.fillStyle = isDark ? '#e2e8f0' : '#1e2c42';
      ctx.fill();
      ctx.save();
      drawPane(logoX + 75 * logoSc, logoY + 75 * logoSc, logoSc);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.90)';
      ctx.fill();
      ctx.clip();
      drawPane(logoX, logoY, logoSc);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = C.ink;
      ctx.font = '700 19px ' + fontSans;
      ctx.fillText('AirBrowse', PAD + 42, 38);
      ctx.fillStyle = C.muted;
      ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? '低上下文浏览器 MCP · 真实收益报告' : 'Low-Context Browser MCP · Savings Report', PAD + 42, 55);

      const decisionOn = !latestEnv || latestEnv.decisionEnabled !== false;
      const provText = decisionOn
        ? (latestEnv ? (latestEnv.provider + ' / ' + latestEnv.model) : 'google / gemini-decision-1')
        : (isZh ? '双层模式 · 免密钥' : '2-Layer Mode · Zero-Key');
      ctx.font = '600 12px ' + fontMono;
      const provW = ctx.measureText(provText).width + 24;
      drawPill(W - PAD - provW, 24, provText, C.greenPillBg, C.greenPillText, '600 12px ' + fontMono, 28);

      // ===== ROW 1: UNIFIED FULL-WIDTH HERO BANNER (1/4 Dark-Gold Seamless Gradient + 3/4 Three Core Tech Pillars) =====
      const row1Y = 74;
      const row1H = 152;
      const bannerW = W - PAD * 2;
      const leftW = Math.round(bannerW * 0.25);
      const pillarW = (bannerW - leftW) / 3;

      drawGlassCard(PAD, row1Y, bannerW, row1H, 16);
      ctx.save();
      roundRectPath(ctx, PAD, row1Y, bannerW, row1H, 16);
      ctx.clip();
      const seamlessBg = ctx.createLinearGradient(PAD, row1Y, PAD + bannerW * 0.42, row1Y);
      seamlessBg.addColorStop(0, '#0f172a');
      seamlessBg.addColorStop(0.45, '#1c1917');
      seamlessBg.addColorStop(0.66, isDark ? 'rgba(38, 29, 18, 0.88)' : 'rgba(38, 29, 18, 0.72)');
      seamlessBg.addColorStop(0.84, isDark ? 'rgba(20, 25, 36, 0.35)' : 'rgba(255, 255, 255, 0.28)');
      seamlessBg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = seamlessBg;
      ctx.fillRect(PAD, row1Y, bannerW * 0.44, row1H);
      const hGlow = ctx.createRadialGradient(PAD + leftW * 0.75, row1Y + row1H * 0.22, 6, PAD + leftW * 0.75, row1Y + row1H * 0.22, leftW * 0.85);
      hGlow.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
      hGlow.addColorStop(0.55, 'rgba(217, 119, 6, 0.08)');
      hGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hGlow;
      ctx.fillRect(PAD, row1Y, leftW + 60, row1H);
      ctx.restore();

      // Hero Left 1/4: Total Saved Tokens
      const hx = PAD, hy = row1Y;
      ctx.fillStyle = '#34d399';
      ctx.font = '700 13px ' + fontSans;
      ctx.fillText('⚡', hx + 18, hy + 28);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.kpiTokens, hx + 35, hy + 28);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('Total Saved', hx + leftW - 16, hy + 27);
      ctx.textAlign = 'left';

      const heroStr = fmtHeroTokens(s.estimatedSavedMainTokens);
      const heroMatch = heroStr.match(/^([0-9.,]+)([A-Za-z]*)$/);
      const heroNum = heroMatch ? heroMatch[1] : heroStr;
      const heroUnit = heroMatch ? heroMatch[2] : '';
      let hFs = 40;
      ctx.font = '700 ' + hFs + 'px ' + fontMono;
      while (ctx.measureText(heroNum + heroUnit).width > leftW - 34 && hFs > 22) {
        hFs -= 1;
        ctx.font = '700 ' + hFs + 'px ' + fontMono;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillText(heroNum, hx + 18, hy + 90);
      if (heroUnit) {
        const numW = ctx.measureText(heroNum).width;
        ctx.fillStyle = '#34d399';
        ctx.fillText(heroUnit, hx + 18 + numW, hy + 90);
      }
      const savedTokShare = Math.max(0, Number(s.estimatedSavedMainTokens) || 0);
      const estAmtShare = (savedTokShare / 1000000) * (isZh ? 21 : 3);
      ctx.fillStyle = '#34d399';
      ctx.font = '600 12.5px ' + fontMono;
      ctx.fillText('tokens', hx + 18, hy + 114);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText(isZh ? '● 实时同步' : '● Live Sync', hx + leftW - 16, hy + 114);
      ctx.textAlign = 'left';
      if (savedTokShare > 0) {
        const anchorText = estAmtShare < 0.01 ? L.heroCostAnchorSmall : L.heroCostAnchor(estAmtShare.toFixed(2));
        ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
        ctx.font = '500 11px ' + fontSans;
        ctx.fillText(fitText(anchorText, leftW - 34, '500 11px ' + fontSans), hx + 18, hy + 136);
      }

      // Hairline vertical dividers between the 3 pillars
      [1, 2].forEach((pi) => {
        const dx = PAD + leftW + pillarW * pi;
        ctx.beginPath();
        ctx.moveTo(dx, row1Y + 18);
        ctx.lineTo(dx, row1Y + row1H - 18);
        ctx.strokeStyle = C.divider;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Pillar 1: Local DOM Distillation
      const p1x = PAD + leftW;
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.kpiPayload, p1x + 20, row1Y + 28);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('DOM DISTILL', p1x + pillarW - 18, row1Y + 27);
      ctx.textAlign = 'left';

      const pct1Dec = s.payloadReductionPct.toFixed(1) + '%';
      ctx.fillStyle = C.ink;
      ctx.font = '700 28px ' + fontMono;
      ctx.fillText(pct1Dec, p1x + 20, row1Y + 72);
      ctx.fillStyle = C.greenPillText;
      ctx.font = '600 12px ' + fontSans;
      ctx.fillText(L.kpiSavedBytes(fmtBytes(s.totalSavedBytes)), p1x + 20, row1Y + 96);

      const tCx = p1x + pillarW - 48;
      const tCy = row1Y + 74;
      const tR = 26;
      ctx.beginPath();
      ctx.arc(tCx, tCy, tR, 0, Math.PI * 2);
      ctx.strokeStyle = C.track;
      ctx.lineWidth = 6;
      ctx.stroke();
      const tPct = Math.max(0, Math.min(100, s.payloadReductionPct)) / 100;
      ctx.beginPath();
      ctx.arc(tCx, tCy, tR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * tPct);
      ctx.strokeStyle = C.emeraldMid;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.font = '700 11.5px ' + fontMono;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pct1Dec, tCx, tCy + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      ctx.fillStyle = C.muted;
      ctx.font = '11.5px ' + fontMono;
      ctx.fillText(fitText(L.kpiPayloadSub(fmtBytes(s.totalRawSnapshotBytes), fmtBytes(s.totalReturnedBytes)), pillarW - 38, '11.5px ' + fontMono), p1x + 20, row1Y + 130);

      // Pillar 2: Multi-Step Round Compression
      const p2x = PAD + leftW + pillarW;
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.kpiTurns, p2x + 20, row1Y + 28);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('TURNS', p2x + pillarW - 18, row1Y + 27);
      ctx.textAlign = 'left';

      ctx.fillStyle = C.ink;
      ctx.font = '700 28px ' + fontMono;
      ctx.fillText(s.savedMainModelTurns + (L.kpiTurnsUnit ? ' ' + L.kpiTurnsUnit : ''), p2x + 20, row1Y + 66);
      const tBadgeText = '-' + s.turnsReductionPct + '%';
      ctx.font = '600 11.5px ' + fontMono;
      const tBadgeW = ctx.measureText(tBadgeText).width + 16;
      drawPill(p2x + pillarW - 18 - tBadgeW, row1Y + 46, tBadgeText, C.greenPillBg, C.greenPillText, '600 11.5px ' + fontMono, 22);

      ctx.save();
      ctx.beginPath();
      const spPts = [[0, 20], [0.22, 17], [0.44, 15], [0.66, 11], [0.84, 7], [1, 3]];
      spPts.forEach((pt, idx) => {
        const sx = p2x + 22 + pt[0] * (pillarW - 46);
        const sy = row1Y + 80 + pt[1];
        if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.strokeStyle = C.emeraldMid;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p2x + pillarW - 24, row1Y + 83, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = C.muted;
      ctx.font = '11.5px ' + fontSans;
      ctx.fillText(fitText(L.kpiTurnsSub(s.savedMainModelTurns || 0, (s.multiStepCalls ?? s.totalCalls) || 0, s.baselineTurns || 0), pillarW - 38, '11.5px ' + fontSans), p2x + 20, row1Y + 130);

      // Pillar 3: Deterministic Fast-Path (0-AI)
      const p3x = PAD + leftW + pillarW * 2;
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.kpiFastpath, p3x + 20, row1Y + 28);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('FAST-PATH', p3x + pillarW - 18, row1Y + 27);
      ctx.textAlign = 'left';

      const detRate = Number(s.deterministicRatePct) || 0;
      ctx.fillStyle = C.ink;
      ctx.font = '700 28px ' + fontMono;
      ctx.fillText(detRate.toFixed(1) + '%', p3x + 20, row1Y + 66);
      const detStepsBadge = L.kpiFastpathSteps(s.deterministicSteps || 0, s.totalSteps || 0);
      ctx.font = '600 11px ' + fontMono;
      const dsbW = ctx.measureText(detStepsBadge).width + 16;
      drawPill(p3x + pillarW - 18 - dsbW, row1Y + 46, detStepsBadge, C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);

      const barX = p3x + 20, barY = row1Y + 90, barW = pillarW - 38;
      roundRectPath(ctx, barX, barY, barW, 8, 4);
      ctx.fillStyle = C.track;
      ctx.fill();
      const detFillW = Math.max(4, barW * Math.max(0, Math.min(1, detRate / 100)));
      roundRectPath(ctx, barX, barY, detFillW, 8, 4);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();

      const p3Sub = decisionOn
        ? L.kpiFastpathSub(fmtGroupedInt(s.deterministicSteps || 0))
        : L.kpiFastpathSubTwoLayer;
      ctx.fillStyle = C.muted;
      ctx.font = '11.5px ' + fontSans;
      ctx.fillText(fitText(p3Sub, pillarW - 38, '11.5px ' + fontSans), p3x + 20, row1Y + 130);

      // ===== ROW 2: COST COMPRESSION DUAL FUNNELS (matching Image 2 middle card) =====
      const row2Y = row1Y + row1H + GAP;
      const row2H = 276;
      drawGlassCard(PAD, row2Y, W - PAD * 2, row2H, 16);

      ctx.fillStyle = C.ink;
      ctx.font = '700 15.5px ' + fontSans;
      ctx.fillText(L.funnelTitle, PAD + 22, row2Y + 30);
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(L.funnelSub, PAD + 22, row2Y + 49);

      const fBadge2 = L.funnelBadgeTurns(s.turnsReductionPct);
      ctx.font = '600 11.5px ' + fontSans;
      const fb2W = ctx.measureText(fBadge2).width + 16;
      drawPill(W - PAD - 22 - fb2W, row2Y + 18, fBadge2, C.greenPillBg, C.greenPillText, '600 11.5px ' + fontSans, 24);
      const fBadge1 = L.funnelBadgeNoise(s.payloadReductionPct.toFixed(1));
      const fb1W = ctx.measureText(fBadge1).width + 16;
      drawPill(W - PAD - 22 - fb2W - 8 - fb1W, row2Y + 18, fBadge1, C.greenPillBg, C.greenPillText, '600 11.5px ' + fontSans, 24);

      const colInnerW = (W - PAD * 2 - 44 - 36) / 2;
      const fLeftX = PAD + 22;
      const fRightX = fLeftX + colInnerW + 36;
      const fTopY = row2Y + 74;

      // Vertical divider
      ctx.beginPath();
      ctx.moveTo(fLeftX + colInnerW + 18, fTopY);
      ctx.lineTo(fLeftX + colInnerW + 18, row2Y + row2H - 18);
      ctx.strokeStyle = C.divider;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tapered funnel arrow helper
      const drawTaperedArrow = (x, y, colorHex, preText, hiText, postText) => {
        ctx.save();
        const g = ctx.createLinearGradient(x, y, x, y + 22);
        g.addColorStop(0, isDark ? 'rgba(16,185,129,0.06)' : 'rgba(5,150,105,0.06)');
        g.addColorStop(0.5, isDark ? 'rgba(16,185,129,0.34)' : 'rgba(5,150,105,0.30)');
        g.addColorStop(1, colorHex);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x + 2, y);
        ctx.bezierCurveTo(x + 9, y + 6, x + 15, y + 9, x + 16, y + 13);
        ctx.lineTo(x + 12, y + 13);
        ctx.lineTo(x + 21, y + 21);
        ctx.lineTo(x + 30, y + 13);
        ctx.lineTo(x + 26, y + 13);
        ctx.bezierCurveTo(x + 27, y + 9, x + 33, y + 6, x + 40, y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        let tx = x + 52;
        const ty = y + 14;
        ctx.font = '12px ' + fontSans;
        if (preText) {
          ctx.fillStyle = C.muted;
          ctx.fillText(preText, tx, ty);
          tx += ctx.measureText(preText).width;
        }
        if (hiText) {
          ctx.fillStyle = C.orangeText;
          ctx.font = '700 12px ' + fontMono;
          ctx.fillText(hiText, tx, ty);
          tx += ctx.measureText(hiText).width;
        }
        if (postText) {
          ctx.fillStyle = C.muted;
          ctx.font = '12px ' + fontSans;
          ctx.fillText(postText, tx, ty);
        }
      };

      // Left Funnel: Context Noise Filtering
      ctx.fillStyle = C.ink;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.funnelLeftTitle, fLeftX, fTopY + 12);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('CONTEXT NOISE', fLeftX + colInnerW, fTopY + 12);
      ctx.textAlign = 'left';

      const rawTokRaw = Math.round((s.totalRawSnapshotBytes || 0) / 4);
      const rawTokDenom = Math.max(1, rawTokRaw);
      const retTok = Math.max(0, Math.round((s.totalReturnedBytes || 0) / 4));
      const distillTokRaw = Math.max(0, s.totalDistilledTokens || s.totalDecisionInputTokens || 0);
      const distillTok = rawTokRaw > 0
        ? Math.min(Math.max(retTok, rawTokRaw), Math.max(retTok, distillTokRaw))
        : 0;
      const useM = rawTokRaw >= 1000000;
      const fmtU = (n) => n === 0 ? '0' : (useM ? (n / 1000000).toFixed(2) + 'M' : (n / 1000).toFixed(1) + 'K');
      const pctDistill = Math.min(100, (distillTok / rawTokDenom) * 100);
      const pctRet = Math.min(100, (retTok / rawTokDenom) * 100);
      const filteredPct = Math.max(0, 100 - pctDistill).toFixed(1);
      const stage2Cut = (distillTok > retTok && distillTok > 0) ? ((1 - retTok / distillTok) * 100).toFixed(1) : null;
      const maxBarPx = colInnerW * 0.80;

      // L-Bar 1
      const lb1Y = fTopY + 26;
      roundRectPath(ctx, fLeftX, lb1Y, maxBarPx, 30, 8);
      ctx.fillStyle = C.emeraldDeep;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 12px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText(L.funnelRawLbl + '  ' + fmtU(rawTokRaw) + ' tokens', fLeftX + maxBarPx - 12, lb1Y + 19);
      ctx.textAlign = 'left';
      drawPill(fLeftX + maxBarPx + 10, lb1Y + 4, '100%', C.chipBg, C.chipText, '600 11px ' + fontMono, 22);

      // L-Arrow 1
      drawTaperedArrow(fLeftX + 2, lb1Y + 35, C.emeraldDeep, isZh ? '本地 DOM 蒸馏，过滤 ' : 'Local DOM distill removes ', filteredPct + '%', isZh ? ' 无关节点' : ' noise');

      // L-Bar 2
      const lb2Y = lb1Y + 62;
      const lb2W = Math.max(10, (pctDistill / 100) * maxBarPx);
      roundRectPath(ctx, fLeftX, lb2Y, lb2W, 30, 5);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      let lm2X = fLeftX + lb2W + 10;
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      const pngDistillLbl = decisionOn ? L.funnelDistillLbl : L.funnelDistillLblTwoLayer;
      ctx.fillText(pngDistillLbl, lm2X, lb2Y + 19);
      lm2X += ctx.measureText(pngDistillLbl).width + 8;
      ctx.fillStyle = C.ink;
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(fmtU(distillTok) + ' tokens', lm2X, lb2Y + 19);
      lm2X += ctx.measureText(fmtU(distillTok) + ' tokens').width + 8;
      drawPill(lm2X, lb2Y + 4, pctDistill.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);

      // L-Arrow 2
      drawTaperedArrow(
        fLeftX + 2,
        lb2Y + 35,
        C.emeraldMid,
        decisionOn
          ? (isZh ? '零输出语义决策 + 精简结果回执' + (stage2Cut ? '，再过滤 ' : '') : 'Zero-output decision + compact receipt' + (stage2Cut ? ', -' : ''))
          : (isZh ? '本地规则定位 + 精简结果回执' + (stage2Cut ? '，再过滤 ' : '') : 'Local fast-path + compact receipt' + (stage2Cut ? ', -' : '')),
        stage2Cut ? (stage2Cut + '%') : '',
        ''
      );

      // L-Bar 3
      const lb3Y = lb2Y + 62;
      const lb3W = Math.min(lb2W, Math.max(8, (pctRet / 100) * maxBarPx));
      roundRectPath(ctx, fLeftX, lb3Y, lb3W, 30, 4);
      ctx.fillStyle = C.emeraldLight;
      ctx.fill();
      let lm3X = fLeftX + lb3W + 10;
      const pngFinalLbl = decisionOn ? L.funnelFinalLbl : L.funnelFinalLblTwoLayer;
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(pngFinalLbl, lm3X, lb3Y + 19);
      lm3X += ctx.measureText(pngFinalLbl).width + 8;
      ctx.fillStyle = C.ink;
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(fmtU(retTok) + ' tokens', lm3X, lb3Y + 19);
      lm3X += ctx.measureText(fmtU(retTok) + ' tokens').width + 8;
      drawPill(lm3X, lb3Y + 4, pctRet.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);

      // Right Funnel: Interaction Turns Compression
      ctx.fillStyle = C.ink;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.funnelRightTitle, fRightX, fTopY + 12);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('INTERACTION TURNS', fRightX + colInnerW, fTopY + 12);
      ctx.textAlign = 'left';

      const baseCalls = s.baselineTurns || 0;
      const baseDenom = Math.max(1, baseCalls);
      const actualCalls = s.multiStepCalls || 0;
      const aiCalls = decisionOn
        ? Math.min(actualCalls, s.multiStepAiCalls || 0)
        : Math.min(actualCalls, s.multiStepAgentHandoffCalls || 0);
      const detCalls = decisionOn
        ? (s.multiStepDeterministicCalls ?? Math.max(0, actualCalls - aiCalls))
        : Math.max(0, actualCalls - aiCalls);
      const detCallPct = actualCalls > 0 ? Number(((detCalls / actualCalls) * 100).toFixed(1)) : 0;
      const multiDecisionTok = s.multiStepDecisionInputTokens ?? s.totalDecisionInputTokens;
      const pctCalls = baseCalls > 0 ? Math.min(100, (actualCalls / baseDenom) * 100) : 0;
      const pctAi = baseCalls > 0 ? Math.min(100, (aiCalls / baseDenom) * 100) : 0;
      const uCall = isZh ? ' 次' : ' calls';

      // R-Bar 1
      roundRectPath(ctx, fRightX, lb1Y, maxBarPx, 30, 8);
      ctx.fillStyle = C.emeraldDeep;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(baseCalls + uCall, fRightX + 12, lb1Y + 19);
      ctx.font = '500 12px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText(L.turnsCompareBase, fRightX + maxBarPx - 12, lb1Y + 19);
      ctx.textAlign = 'left';
      drawPill(fRightX + maxBarPx + 10, lb1Y + 4, baseCalls > 0 ? '100%' : '0%', C.chipBg, C.chipText, '600 11px ' + fontMono, 22);

      // R-Arrow 1
      drawTaperedArrow(fRightX + 2, lb1Y + 35, C.emeraldDeep, isZh ? '多步批量编排，省下 ' : 'Multi-step chaining saves ', s.savedMainModelTurns + (isZh ? ' 次' : ' turns'), isZh ? ' 主 AI 往返' : '');

      // R-Bar 2
      const rb2W = Math.max(70, (pctCalls / 100) * maxBarPx);
      roundRectPath(ctx, fRightX, lb2Y, rb2W, 30, 8);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(actualCalls + uCall, fRightX + 12, lb2Y + 19);
      if (rb2W >= 185) {
        ctx.font = '500 12px ' + fontSans;
        ctx.textAlign = 'right';
        ctx.fillText(L.funnelCallsLbl, fRightX + rb2W - 12, lb2Y + 19);
        ctx.textAlign = 'left';
        drawPill(fRightX + rb2W + 10, lb2Y + 4, pctCalls.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);
      } else {
        let rm2X = fRightX + rb2W + 10;
        ctx.fillStyle = C.muted;
        ctx.font = '12px ' + fontSans;
        ctx.fillText(L.funnelCallsLbl, rm2X, lb2Y + 19);
        rm2X += ctx.measureText(L.funnelCallsLbl).width + 8;
        drawPill(rm2X, lb2Y + 4, pctCalls.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);
      }

      // R-Arrow 2
      drawTaperedArrow(fRightX + 2, lb2Y + 35, C.emeraldMid, isZh ? ('其中 ' + detCalls + ' 次 (') : (detCalls + ' calls ('), detCallPct.toFixed(1) + '%', isZh ? ') 全程走确定性直通（零 AI）' : ') 0-AI deterministic fast-path');

      // R-Bar 3
      const rb3W = Math.min(rb2W, Math.max(60, (pctAi / 100) * maxBarPx));
      roundRectPath(ctx, fRightX, lb3Y, rb3W, 30, 8);
      ctx.fillStyle = C.emeraldSoftBg;
      ctx.fill();
      ctx.strokeStyle = C.emeraldSoftBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = C.greenPillText;
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(aiCalls + uCall, fRightX + 12, lb3Y + 19);
      let rm3X = fRightX + rb3W + 10;
      const aiLbl = decisionOn ? L.funnelDecLbl : L.funnelDecLblTwoLayer;
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(aiLbl, rm3X, lb3Y + 19);
      rm3X += ctx.measureText(aiLbl).width + 8;
      const aiPW = drawPill(rm3X, lb3Y + 4, pctAi.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);
      if (decisionOn) {
        ctx.fillStyle = C.subtle;
        ctx.font = '11.5px ' + fontMono;
        ctx.fillText(fmtK(multiDecisionTok) + ' tokens', rm3X + aiPW + 8, lb3Y + 19);
      } else if (aiCalls === 0) {
        ctx.fillStyle = C.subtle;
        ctx.font = '11.5px ' + fontSans;
        ctx.fillText(L.funnelHandoffZeroNote, rm3X + aiPW + 8, lb3Y + 19);
      }

      // ===== ROW 3: FULL-WIDTH 15-DAY PAYLOAD/CALLS TREND =====
      const row3Y = row2Y + row2H + GAP;
      const row3H = 264;
      const leftCardW = W - PAD * 2;

      // Row 3 Left: 15-Day Payload & Calls Trend
      drawGlassCard(PAD, row3Y, leftCardW, row3H, 16);
      const series = (latestSeries || []).slice(-15);
      const periodBytes = series.reduce((acc, p) => acc + (p.savedBytes || 0), 0);
      const periodCalls = series.reduce((acc, p) => acc + (p.calls || 0), 0);
      ctx.fillStyle = C.ink;
      ctx.font = '700 15px ' + fontSans;
      ctx.fillText(isZh ? '近 15 天载荷拦截与调用趋势' : '15-Day Payload Saved & Calls Trend', PAD + 22, row3Y + 30);
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(
        isZh
          ? ('周期累计拦截 ' + fmtBytes(periodBytes) + ' (~' + fmtK(Math.round(periodBytes / 4)) + ' tokens) · 共 ' + periodCalls + ' 次')
          : ('Period saved ' + fmtBytes(periodBytes) + ' (~' + fmtK(Math.round(periodBytes / 4)) + ' tokens) · ' + periodCalls + ' calls'),
        PAD + 22,
        row3Y + 49
      );

      // Legend
      const legX = PAD + leftCardW - 22;
      ctx.font = '11.5px ' + fontSans;
      const leg2 = isZh ? '调用次数' : 'Calls';
      const leg1 = isZh ? '拦截载荷' : 'Saved Payload';
      const leg2W = ctx.measureText(leg2).width;
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'right';
      ctx.fillText(leg2, legX, row3Y + 30);
      ctx.beginPath();
      ctx.arc(legX - leg2W - 8, row3Y + 26, 4, 0, Math.PI * 2);
      ctx.fillStyle = C.indigoBar;
      ctx.fill();
      const leg1EndX = legX - leg2W - 24;
      const leg1W = ctx.measureText(leg1).width;
      ctx.fillStyle = C.muted;
      ctx.fillText(leg1, leg1EndX, row3Y + 30);
      ctx.beginPath();
      ctx.arc(leg1EndX - leg1W - 8, row3Y + 26, 4, 0, Math.PI * 2);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      ctx.textAlign = 'left';

      const gx = PAD + 68, gy = row3Y + 70, gw = leftCardW - 96, gh = 160;
      const maxBytes = Math.max(1024, ...series.map((p) => p.savedBytes || 0));
      const maxCalls = Math.max(1, ...series.map((p) => p.calls || 0));
      [0, 0.5, 1].forEach((ratio) => {
        const yy = gy + gh - ratio * gh;
        ctx.beginPath();
        ctx.moveTo(gx, yy);
        ctx.lineTo(gx + gw, yy);
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = C.subtle;
        ctx.font = '10.5px ' + fontMono;
        ctx.textAlign = 'right';
        ctx.fillText(ratio === 0 ? '0' : fmtBytes(maxBytes * ratio), gx - 10, yy + 4);
        ctx.textAlign = 'left';
      });

      const stepX = gw / Math.max(1, series.length);
      const trendBarW = Math.max(10, Math.min(24, stepX * 0.48));
      const linePts = [];
      series.forEach((p, idx) => {
        const cx = gx + stepX * idx + stepX / 2;
        const callsH = ((p.calls || 0) / maxCalls) * (gh * 0.72);
        if (callsH > 0) {
          roundRectPath(ctx, cx - trendBarW / 2, gy + gh - callsH, trendBarW, callsH, 4);
          ctx.fillStyle = C.indigoBar;
          ctx.fill();
        }
        if ((p.savedBytes || 0) > 0) {
          const py = gy + gh - ((p.savedBytes || 0) / maxBytes) * gh;
          linePts.push({ x: cx, y: py });
        }
        if (idx % 3 === 0 || idx === series.length - 1) {
          ctx.fillStyle = C.subtle;
          ctx.font = '10px ' + fontMono;
          ctx.textAlign = 'center';
          ctx.fillText(p.label, cx, gy + gh + 18);
          ctx.textAlign = 'left';
        }
      });

      if (linePts.length > 0) {
        if (linePts.length > 1) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(linePts[0].x, gy + gh);
          linePts.forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.lineTo(linePts[linePts.length - 1].x, gy + gh);
          ctx.closePath();
          const areaG = ctx.createLinearGradient(0, gy, 0, gy + gh);
          areaG.addColorStop(0, isDark ? 'rgba(52, 211, 153, 0.22)' : 'rgba(16, 185, 129, 0.18)');
          areaG.addColorStop(1, 'rgba(16, 185, 129, 0.01)');
          ctx.fillStyle = areaG;
          ctx.fill();
          ctx.restore();

          ctx.beginPath();
          linePts.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
          ctx.strokeStyle = C.lineGreen;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        linePts.forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = C.dotFill;
          ctx.fill();
          ctx.strokeStyle = C.lineGreen;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        });
      }



      // ===== FOOTER (Left: local privacy note | Right: GitHub URL) =====
      const footY = H - 24;
      ctx.fillStyle = C.subtle;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(
        (isZh ? '由 AirBrowse 本地统计生成（零隐私正文落盘）· ' : 'Generated locally by AirBrowse (zero page content stored) · ') +
          new Date().toISOString().slice(0, 10),
        PAD,
        footY
      );
      const ghDisplay = (ABOUT_LINKS.githubRepo || 'https://github.com/aquelity/AirBrowse').replace('https://', '').replace('http://', '');
      ctx.fillStyle = C.ink;
      ctx.font = '600 12.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('GitHub · ' + ghDisplay, W - PAD, footY);
      ctx.textAlign = 'left';

      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'airbrowse-savings-' + new Date().toISOString().slice(0, 10) + '.png';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast(t().toastExportedPng, 'ok');
      }, 'image/png');
    }

    document.getElementById('tab-dashboard').onclick = () => switchTab('dashboard');
    document.getElementById('tab-settings').onclick = () => switchTab('settings');
    document.getElementById('tab-mcp').onclick = () => switchTab('mcp');
    document.getElementById('tab-system').onclick = () => switchTab('system');
    const tabGuideBtn = document.getElementById('tab-guide');
    if (tabGuideBtn) tabGuideBtn.onclick = () => switchTab('guide');
    document.getElementById('btn-goto-settings').onclick = () => switchTab('settings');
    document.getElementById('btn-empty-setup').onclick = () => {
      const target = document.getElementById('btn-empty-setup').dataset.target || 'settings';
      switchTab(target);
    };
    document.getElementById('btn-empty-refresh').onclick = () => loadStatsData();
    document.getElementById('btn-onb-step-1').onclick = () => switchTab('settings');
    document.getElementById('btn-onb-step-2').onclick = () => switchTab('mcp');
    document.getElementById('btn-empty-demo').onclick = async () => {
      const btn = document.getElementById('btn-empty-demo');
      const statusEl = document.getElementById('empty-demo-status');
      const L = t();
      btn.disabled = true;
      btn.textContent = L.onbDemoRunning;
      if (statusEl) {
        statusEl.className = 'badge badge-blue';
        statusEl.textContent = L.onbDemoRunning;
        statusEl.classList.remove('hidden');
      }
      try {
        const res = await api('/api/demo/run', { method: 'POST', body: '{}' });
        const msg = L.onbDemoSuccess(
          res.reductionPct != null ? res.reductionPct : 95,
          fmtGroupedInt(res.estimatedSavedTokens || 0),
          res.latencyMs || 0
        );
        if (statusEl) {
          statusEl.className = 'badge badge-green';
          statusEl.textContent = msg;
          statusEl.classList.remove('hidden');
        }
        showToast(msg, 'ok');
        await loadStatsData(false);
      } catch (err) {
        const errCode = err && err.data && err.data.errorCode;
        const errMsg = errCode === 'browser_unavailable' ? L.onbDemoErrBrowser : (err && err.message ? err.message : String(err));
        if (statusEl) {
          statusEl.className = 'badge badge-amber';
          statusEl.textContent = errMsg;
          statusEl.classList.remove('hidden');
        }
        showToast(errMsg, 'warn');
      } finally {
        btn.disabled = false;
        btn.textContent = t().onbDemoBtn;
      }
    };
    document.getElementById('btn-theme').onclick = async () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('airbrowse_theme', theme); } catch (_) {}
      updateThemeButton();
      renderDashboard();
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify({ patch: { ui: { theme } } }) });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-lang').onclick = async () => {
      lang = lang === 'zh-CN' ? 'en' : 'zh-CN';
      applyStaticLabels();
      renderDashboard();
      renderMcpSnippet();
      renderRulesSnippet();
      renderAgentsList();
      renderAboutAndProducts();
      loadMoreProducts(lang);
      if (activeTab === 'guide' && typeof renderGuideView === 'function') renderGuideView();
      if (activeTab === 'system') loadFeedbackConfig(false);
      updateKeyHint();
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: { ui: { lang } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-copy-reopen').onclick = async () => {
      await navigator.clipboard.writeText('airbrowse start').catch(() => {});
      const btn = document.getElementById('btn-copy-reopen');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = 'airbrowse start';
        btn.classList.remove('btn-copied');
      }, 1800);
    };
    document.querySelectorAll('#window-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        currentWindow = btn.dataset.window;
        document.querySelectorAll('#window-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        loadStatsData();
      };
    });
    document.querySelectorAll('#trend-mode-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        trendMode = btn.dataset.mode;
        document.querySelectorAll('#trend-mode-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTrendChart();
      };
    });
    document.querySelectorAll('#trend-days-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        trendDays = Number(btn.dataset.days);
        document.querySelectorAll('#trend-days-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTrendChart();
      };
    });
    document.querySelectorAll('#breakdown-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        breakdownDim = btn.dataset.dim;
        document.querySelectorAll('#breakdown-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderBreakdownTable();
      };
    });
    document.querySelectorAll('#trace-filter-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        traceFilter = btn.dataset.traceFilter;
        document.querySelectorAll('#trace-filter-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderRecentTraces();
      };
    });
    const SETTINGS_ANCHOR_IDS = ['sec-provider-card', 'sec-browser-card', 'sec-tuning-card'];
    // Configuration modules are mounted by #ab-cockpit.
    document.querySelectorAll('#mcp-client-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        mcpClientPreset = btn.dataset.client;
        document.querySelectorAll('#mcp-client-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderMcpSnippet();
      };
    });
    document.getElementById('btn-refresh').onclick = () => loadStatsData();
    document.getElementById('btn-export-png').onclick = () => {
      exportShareCardPng();
      const btn = document.getElementById('btn-export-png');
      btn.textContent = t().exportedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().exportPng;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    async function dismissActiveMilestone(milestoneId) {
      if (!milestoneId) return;
      if (!dismissedMilestones.includes(milestoneId)) {
        dismissedMilestones = [...dismissedMilestones, milestoneId];
      }
      const banner = document.getElementById('milestone-banner');
      if (banner) banner.classList.add('hidden');
      await api('/api/ui/milestone-dismissed', {
        method: 'POST',
        body: JSON.stringify({ milestoneId }),
      }).catch(() => {});
    }
    const btnMilestoneShare = document.getElementById('btn-milestone-share');
    if (btnMilestoneShare) {
      btnMilestoneShare.onclick = () => {
        const banner = document.getElementById('milestone-banner');
        const milestoneId = banner ? banner.dataset.milestoneId : '';
        exportShareCardPng();
        void dismissActiveMilestone(milestoneId);
      };
    }
    const btnMilestoneDismiss = document.getElementById('btn-milestone-dismiss');
    if (btnMilestoneDismiss) {
      btnMilestoneDismiss.onclick = () => {
        const banner = document.getElementById('milestone-banner');
        const milestoneId = banner ? banner.dataset.milestoneId : '';
        void dismissActiveMilestone(milestoneId);
      };
    }

    function renderDoctorReport(report) {
      const L = t();
      const isZh = lang === 'zh-CN';
      const summaryEl = document.getElementById('doctor-modal-summary');
      const listEl = document.getElementById('doctor-check-list');
      if (!summaryEl || !listEl) return;
      const s = report.summary || { pass: 0, warn: 0, fail: 0 };
      summaryEl.textContent =
        s.warn === 0 && s.fail === 0
          ? L.doctorSummaryHealthy(report.durationMs || 0)
          : L.doctorSummaryIssues(s.pass, s.warn, s.fail, report.durationMs || 0);
      listEl.innerHTML = '';
      (report.checks || []).forEach((chk) => {
        const row = document.createElement('div');
        row.className = 'doctor-item';
        const main = document.createElement('div');
        main.className = 'doctor-item-main';
        const dot = document.createElement('span');
        dot.className = 'doctor-dot ' + (chk.status || 'pass');
        const copy = document.createElement('div');
        const title = document.createElement('div');
        title.className = 'doctor-item-title';
        title.textContent = isZh ? chk.titleZh : chk.titleEn;
        const detail = document.createElement('div');
        detail.className = 'doctor-item-detail';
        detail.textContent = isZh ? chk.detailZh : chk.detailEn;
        copy.appendChild(title);
        copy.appendChild(detail);
        main.appendChild(dot);
        main.appendChild(copy);
        row.appendChild(main);

        if (chk.status !== 'pass' && chk.fixAction) {
          const fixBtn = document.createElement('button');
          fixBtn.type = 'button';
          fixBtn.className = 'btn doctor-item-fix' + (chk.status === 'fail' ? ' btn-primary' : '');
          if (chk.fixAction === 'sync_mcp') fixBtn.textContent = L.doctorFixMcp;
          else if (chk.fixAction === 'update_rules') fixBtn.textContent = L.doctorFixRules;
          else if (chk.fixAction === 'open_extension_guide') fixBtn.textContent = L.doctorFixGuide;
          else fixBtn.textContent = L.doctorFixSettings;

          fixBtn.onclick = async () => {
            if (chk.fixAction === 'open_extension_guide') {
              document.getElementById('doctor-modal')?.classList.add('hidden');
              document.getElementById('tab-mcp')?.click();
              return;
            }
            if (chk.fixAction === 'open_settings') {
              document.getElementById('doctor-modal')?.classList.add('hidden');
              document.getElementById('tab-settings')?.click();
              return;
            }
            fixBtn.disabled = true;
            fixBtn.textContent = L.doctorFixing;
            try {
              const res = await api('/api/doctor/fix', {
                method: 'POST',
                body: JSON.stringify({
                  action: chk.fixAction,
                  targetAgentIds: chk.targetAgentIds || [],
                }),
              });
              showToast(L.doctorFixedToast(res.fixedCount || 0), 'ok');
              await runDoctorCheck();
            } catch (err) {
              showToast(err instanceof Error ? err.message : String(err), 'warn');
              fixBtn.disabled = false;
            }
          };
          row.appendChild(fixBtn);
        }
        listEl.appendChild(row);
      });
    }

    async function runDoctorCheck() {
      const modal = document.getElementById('doctor-modal');
      const summaryEl = document.getElementById('doctor-modal-summary');
      const listEl = document.getElementById('doctor-check-list');
      const rerunBtn = document.getElementById('btn-doctor-rerun');
      if (!modal || !summaryEl || !listEl) return;
      const L = t();
      modal.classList.remove('hidden');
      summaryEl.textContent = L.doctorRunning;
      listEl.innerHTML = '';
      if (rerunBtn) rerunBtn.disabled = true;
      try {
        const report = await api('/api/doctor/run', { method: 'POST', body: '{}' });
        renderDoctorReport(report);
      } catch (err) {
        summaryEl.textContent = err instanceof Error ? err.message : String(err);
      } finally {
        if (rerunBtn) rerunBtn.disabled = false;
      }
    }

    const btnRunDoctor = document.getElementById('btn-run-doctor');
    if (btnRunDoctor) btnRunDoctor.onclick = () => void runDoctorCheck();
    const btnDoctorRerun = document.getElementById('btn-doctor-rerun');
    if (btnDoctorRerun) btnDoctorRerun.onclick = () => void runDoctorCheck();
    const btnCloseDoctor = document.getElementById('btn-close-doctor');
    if (btnCloseDoctor) btnCloseDoctor.onclick = () => document.getElementById('doctor-modal')?.classList.add('hidden');
    const doctorModalEl = document.getElementById('doctor-modal');
    if (doctorModalEl) {
      doctorModalEl.addEventListener('click', (ev) => {
        if (ev.target === doctorModalEl) doctorModalEl.classList.add('hidden');
      });
    }
    document.getElementById('btn-reset-stats').onclick = () => {
      document.getElementById('reset-stats-done').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.add('hidden');
      document.getElementById('reset-stats-confirm-box').classList.remove('hidden');
    };
    document.getElementById('btn-reset-stats-cancel').onclick = () => {
      document.getElementById('reset-stats-confirm-box').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.remove('hidden');
    };
    document.getElementById('btn-reset-stats-confirm').onclick = async () => {
      await api('/api/stats/reset', { method: 'POST' });
      document.getElementById('reset-stats-confirm-box').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.remove('hidden');
      const doneEl = document.getElementById('reset-stats-done');
      doneEl.textContent = t().toastResetOk;
      doneEl.classList.remove('hidden');
      setTimeout(() => doneEl.classList.add('hidden'), 3200);
      await loadStatsData(false);
    };

    async function triggerDesktopInstall(onSuccess, onError) {
      try {
        const res = await api('/api/desktop/install', { method: 'POST' });
        onSuccess(res);
      } catch (err) {
        onError(err);
      }
    }
    document.getElementById('btn-install-desktop').onclick = () => {
      const resEl = document.getElementById('desktop-install-result');
      triggerDesktopInstall(
        (res) => {
          resEl.className = 'badge badge-green';
          resEl.textContent = t().desktopInstalled(res.label);
          resEl.classList.remove('hidden');
        },
        (err) => {
          resEl.className = 'badge badge-amber';
          resEl.textContent = err.message;
          resEl.classList.remove('hidden');
        }
      );
    };
    document.getElementById('btn-mcp-goto-key').onclick = () => {
      switchTab('settings');
      setTimeout(() => {
        const keyInput = document.getElementById('inp-api-key');
        if (keyInput) keyInput.focus();
      }, 60);
    };
    const btnMcpDisable = document.getElementById('btn-mcp-disable-decision');
    if (btnMcpDisable) {
      btnMcpDisable.onclick = async () => {
        btnMcpDisable.disabled = true;
        try {
          await disableDecisionAndRefresh();
        } catch (err) {
          showToast(err.message, 'warn');
        } finally {
          btnMcpDisable.disabled = false;
        }
      };
    }
    document.getElementById('btn-dismiss-console-notice').onclick = async () => {
      const noticeEl = document.getElementById('console-notice');
      if (noticeEl) noticeEl.classList.add('hidden');
      try { localStorage.setItem('airbrowse_console_notice_dismissed', '1'); } catch (_) {}
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            patch: { ui: { dismissedConsoleNotice: true } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-dismiss-settings-notice').onclick = async () => {
      const noticeEl = document.getElementById('settings-notice');
      if (noticeEl) noticeEl.classList.add('hidden');
      try { localStorage.setItem('airbrowse_settings_notice_dismissed', '1'); } catch (_) {}
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            patch: { ui: { dismissedSettingsNotice: true } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    async function saveSystemUiSetting() {
      const badge = document.getElementById('system-save-status');
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: {
              ui: {
                statsEnabled: document.getElementById('inp-stats-enabled').checked,
                recordDomain: document.getElementById('inp-record-domain').checked,
              },
            },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
        if (badge) {
          badge.className = 'badge badge-green';
          badge.textContent = t().toastSaved;
          badge.classList.remove('hidden');
          setTimeout(() => badge.classList.add('hidden'), 2600);
        }
      } catch (err) {
        if (badge) {
          badge.className = 'badge badge-amber';
          badge.textContent = err.message;
          badge.classList.remove('hidden');
        }
      }
    }
    ['inp-stats-enabled', 'inp-record-domain'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => saveSystemUiSetting());
    });

    let pendingImportContent = '';
    let pendingImportMode = 'append';
    document.getElementById('btn-export-stats').onclick = async () => {
      const res = await fetch('/api/stats/export', { headers: { 'X-AirBrowse-Token': TOKEN } });
      if (!res.ok) return;
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'airbrowse-events-' + new Date().toISOString().slice(0, 10) + '.jsonl';
      a.click();
      URL.revokeObjectURL(a.href);
      const btn = document.getElementById('btn-export-stats');
      btn.textContent = t().exportedStatsInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().btnExportStats;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-import-stats').onclick = () => {
      document.getElementById('sync-stats-result').classList.add('hidden');
      const inp = document.getElementById('inp-import-stats-file');
      inp.value = '';
      inp.click();
    };
    document.getElementById('inp-import-stats-file').onchange = async (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      pendingImportContent = await file.text();
      pendingImportMode = 'append';
      document.getElementById('import-file-name').textContent = file.name;
      document.querySelectorAll('#import-mode-control .seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.importMode === 'append');
      });
      document.getElementById('import-replace-warn').classList.add('hidden');
      document.getElementById('btn-import-confirm').className = 'btn btn-primary';
      document.getElementById('import-stats-panel').classList.remove('hidden');
    };
    document.querySelectorAll('#import-mode-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        pendingImportMode = btn.dataset.importMode;
        document.querySelectorAll('#import-mode-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        const isReplace = pendingImportMode === 'replace';
        document.getElementById('import-replace-warn').classList.toggle('hidden', !isReplace);
        document.getElementById('btn-import-confirm').className = isReplace ? 'btn btn-danger-solid' : 'btn btn-primary';
      };
    });
    document.getElementById('btn-import-cancel').onclick = () => {
      pendingImportContent = '';
      document.getElementById('import-stats-panel').classList.add('hidden');
    };
    document.getElementById('btn-import-confirm').onclick = async () => {
      const resBadge = document.getElementById('sync-stats-result');
      try {
        const result = await api('/api/stats/import', {
          method: 'POST',
          body: JSON.stringify({ mode: pendingImportMode, content: pendingImportContent }),
        });
        document.getElementById('import-stats-panel').classList.add('hidden');
        pendingImportContent = '';
        resBadge.className = 'badge badge-green';
        resBadge.textContent = result.mode === 'replace'
          ? t().importResultReplace(result.importedCount, result.skippedDuplicateCount)
          : t().importResultAppend(result.importedCount, result.skippedDuplicateCount, result.totalCount);
        resBadge.classList.remove('hidden');
        await loadStatsData(false);
      } catch (err) {
        resBadge.className = 'badge badge-amber';
        resBadge.textContent = err.message;
        resBadge.classList.remove('hidden');
      }
    };

    function syncKeyActionButtons() {
      const inp = document.getElementById('inp-api-key');
      const hasVal = Boolean(inp && inp.value.trim().length > 0);
      document.getElementById('btn-confirm-key').classList.toggle('hidden', !hasVal);
      document.getElementById('btn-cancel-key').classList.toggle('hidden', !hasVal);
    }
    const inpDecToggle = document.getElementById('inp-decision-enabled');
    if (inpDecToggle) {
      inpDecToggle.addEventListener('change', () => {
        syncDecisionUiState();
        setDirty(true);
      });
    }
    document.getElementById('prov-google').onclick = () => selectProviderCard('google', true);
    document.getElementById('prov-system-one').onclick = () => selectProviderCard('system-one', true);
    document.getElementById('bmode-managed').onclick = () => selectBrowserModeCard('managed', true);
    document.getElementById('bmode-extension').onclick = () => selectBrowserModeCard('extension', true);
    const saveQuickBrowserMode = async (mode) => {
      selectBrowserModeCard(mode, false);
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({ patch: { browser: { mode } } }),
        });
        populateSettingsForm(updated);
        if (mode === 'extension') {
          switchTab('settings'); const el = document.getElementById('sec-browser-card');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('onb-bmode-managed').onclick = () => saveQuickBrowserMode('managed');
    document.getElementById('onb-bmode-extension').onclick = () => saveQuickBrowserMode('extension');
    document.getElementById('btn-refresh-ext-status').onclick = () => loadExtensionStatus();
    document.getElementById('btn-open-ext-folder').onclick = async () => {
      try {
        await api('/api/extension/open-folder', { method: 'POST', body: '{}' });
        showToast(t().extFolderOpened, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('inp-api-key').addEventListener('input', () => syncKeyActionButtons());
    document.getElementById('inp-api-key').addEventListener('keydown', (ev) => {
      const hasVal = document.getElementById('inp-api-key').value.trim().length > 0;
      if (!hasVal) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        document.getElementById('btn-confirm-key').click();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        document.getElementById('btn-cancel-key').click();
      }
    });
    document.getElementById('btn-cancel-key').onclick = () => {
      document.getElementById('inp-api-key').value = '';
      syncKeyActionButtons();
    };
    document.getElementById('btn-confirm-key').onclick = async () => {
      const inp = document.getElementById('inp-api-key');
      const rawKey = inp.value.trim();
      if (!rawKey) return;
      const confirmBtn = document.getElementById('btn-confirm-key');
      const cancelBtn = document.getElementById('btn-cancel-key');
      const prov = getSelectedProvider();
      const keys = prov === 'google' ? { geminiApiKey: rawKey } : { jevApiKey: rawKey };
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      confirmBtn.textContent = t().savingKey;
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: { provider: prov, keys },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
        document.getElementById('cfg-meta-path').textContent = '~/.airbrowse/config.json · Revision #' + updated.revision;
        inp.value = '';
        syncKeyActionButtons();
        updateKeyHint();
        await loadStatsData(false);
        window.abPanel?.sync(); showToast(t().keySavedInline, 'ok');
      } catch (err) {
        if (err.status === 409) {
          setInlineSaveStatus(t().toastExternalChange, 'warn', t().toastSyncBtn, () => loadConfigData(true));
        } else {
          setInlineSaveStatus(err.message, 'warn');
        }
      } finally {
        confirmBtn.disabled = false;
        cancelBtn.disabled = false;
        confirmBtn.textContent = t().confirmKey;
      }
    };
    document.querySelectorAll('#view-settings input, #view-settings select').forEach((el) => {
      if (el.id === 'inp-api-key') return;
      el.addEventListener('change', () => setDirty(true));
      el.addEventListener('input', () => setDirty(true));
    });
    TUNE_KEYS.forEach((k) => {
      const numEl = document.getElementById('inp-' + k);
      const rngEl = document.getElementById('rng-' + k);
      if (!numEl || !rngEl) return;
      rngEl.addEventListener('input', () => {
        numEl.value = rngEl.value;
        syncSliderTrack(rngEl);
        setDirty(true);
      });
      numEl.addEventListener('input', () => {
        const v = Number(numEl.value);
        if (!Number.isNaN(v)) {
          const min = Number(rngEl.min);
          const max = Number(rngEl.max);
          rngEl.value = String(Math.min(max, Math.max(min, v)));
          syncSliderTrack(rngEl);
        }
        setDirty(true);
      });
    });
    document.getElementById('btn-discard').onclick = () => { if (serverConfig) populateSettingsForm(serverConfig); };
    document.getElementById('btn-reset-tuning').onclick = () => {
      const defs = AB_DEFAULTS;
      Object.entries(defs).forEach(([k, v]) => {
        document.getElementById('inp-' + k).value = v;
        const rng = document.getElementById('rng-' + k);
        if (rng) { rng.value = v; syncSliderTrack(rng); }
      });
      setDirty(true);
    };
    document.getElementById('btn-copy-mcp').onclick = async () => {
      const text = document.getElementById('mcp-snippet-code').textContent || '';
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-mcp');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().copyMcp;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.querySelectorAll('#mcp-first-prompt-mode .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        firstPromptMode = btn.dataset.mode || 'coding';
        firstPromptModeManual = true;
        if (typeof renderFirstTestPrompt === 'function') renderFirstTestPrompt();
      };
    });
    const btnCopyFirstPrompt = document.getElementById('btn-copy-first-prompt');
    if (btnCopyFirstPrompt) {
      btnCopyFirstPrompt.onclick = async () => {
        const text = (document.getElementById('mcp-first-prompt-code') || {}).textContent || '';
        await navigator.clipboard.writeText(text);
        btnCopyFirstPrompt.textContent = t().copiedInline;
        btnCopyFirstPrompt.classList.add('btn-copied');
        setTimeout(() => {
          btnCopyFirstPrompt.textContent = t().copyFirstPrompt;
          btnCopyFirstPrompt.classList.remove('btn-copied');
        }, 2000);
      };
    }
    document.getElementById('btn-copy-rules').onclick = async () => {
      const text = document.getElementById('mcp-rules-code').textContent || '';
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-rules');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().copyRules;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-test-conn').onclick = async () => {
      const btn = document.getElementById('btn-test-conn');
      const badge = document.getElementById('test-conn-result');
      const hintBox = document.getElementById('test-conn-hint');
      btn.disabled = true;
      btn.textContent = t().testingConn;
      badge.classList.add('hidden');
      if (hintBox) {
        hintBox.classList.add('hidden');
        hintBox.innerHTML = '';
      }
      try {
        const prov = getSelectedProvider();
        const res = await api('/api/test-connection', {
          method: 'POST',
          body: JSON.stringify({
            provider: prov,
            model: document.getElementById('inp-model').value.trim(),
            baseUrl: document.getElementById('inp-base-url').value.trim(),
            apiKey: document.getElementById('inp-api-key').value.trim() || undefined,
          }),
        });
        badge.className = 'badge badge-green';
        badge.textContent = t().testOk(res.latencyMs, res.inputTokens);
      } catch (err) {
        const L = t();
        const errCode = (err && err.data && err.data.errorCode) ? err.data.errorCode : 'unknown';
        const errInfo = (L.testErrMap && L.testErrMap[errCode]) || L.testErrMap.unknown;
        badge.className = 'badge badge-amber';
        badge.textContent = errInfo.title;
        if (hintBox) {
          const actionHtml = errInfo.action && errInfo.target
            ? '<button type="button" class="toast-action" data-focus-target="' + esc(errInfo.target) + '">' + esc(errInfo.action) + '</button>'
            : '';
          hintBox.innerHTML =
            '<div class="test-conn-detail-head">' +
              '<span class="test-conn-detail-title">' + esc(errInfo.title) + '</span>' +
              actionHtml +
            '</div>' +
            '<div class="test-conn-detail-hint">' + esc(errInfo.hint) + '</div>' +
            '<div class="test-conn-detail-raw">' + esc(L.testErrRawPrefix + (err && err.message ? err.message : String(err))) + '</div>';
          hintBox.classList.remove('hidden');
          const jumpBtn = hintBox.querySelector('[data-focus-target]');
          if (jumpBtn) {
            jumpBtn.onclick = () => {
              const targetEl = document.getElementById(jumpBtn.dataset.focusTarget);
              if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => targetEl.focus(), 180);
              }
            };
          }
        }
      } finally {
        btn.disabled = false;
        btn.textContent = t().testConn;
      }
    };
    document.getElementById('btn-clear-proxy').onclick = async () => {
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify({ patch: { network: { proxy: '' } } }) });
        populateSettingsForm(updated);
        await loadStatsData(false);
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('btn-save-config').onclick = async () => {
      const prov = getSelectedProvider();
      const rawKey = document.getElementById('inp-api-key').value.trim();
      const keys = {};
      if (rawKey) {
        if (prov === 'google') keys.geminiApiKey = rawKey;
        else keys.jevApiKey = rawKey;
      }
      const proxyVal = document.getElementById('inp-proxy').value.trim();
      const payload = {
        expectedRevision: observedRevision,
        patch: {
          decisionEnabled: document.getElementById('inp-decision-enabled').checked,
          provider: prov,
          model: document.getElementById('inp-model').value.trim(),
          baseUrl: document.getElementById('inp-base-url').value.trim(),
          keys,
          browser: {
            mode: getSelectedBrowserMode(),
            extensionBridgePort: Number(document.getElementById('inp-bridge-port').value) || 19384,
            channel: document.getElementById('inp-channel').value,
            headless: !document.getElementById('inp-headed').checked,
            keepOpenOnExit: document.getElementById('inp-keep-open').checked,
            profileDir: document.getElementById('inp-profile-dir').value.trim(),
            cdpUrl: document.getElementById('inp-cdp-url').value.trim(),
          },
          ...(proxyVal ? { network: { proxy: proxyVal } } : {}),
          ui: {
            statsEnabled: document.getElementById('inp-stats-enabled').checked,
            recordDomain: document.getElementById('inp-record-domain').checked,
          },
          tuning: {
            maxDistillTokens: Number(document.getElementById('inp-maxDistillTokens').value),
            maxCandidates: Number(document.getElementById('inp-maxCandidates').value),
            minConfidence: Number(document.getElementById('inp-minConfidence').value),
            minMargin: Number(document.getElementById('inp-minMargin').value),
            defaultMaxSteps: Number(document.getElementById('inp-defaultMaxSteps').value),
            decisionTimeoutMs: Number(document.getElementById('inp-decisionTimeoutMs').value),
            actionTimeoutMs: Number(document.getElementById('inp-actionTimeoutMs').value),
          },
        },
      };
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify(payload) });
        populateSettingsForm(updated);
        await loadStatsData(false);
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        if (err.status === 409) {
          setInlineSaveStatus(t().toastExternalChange, 'warn', t().toastSyncBtn, () => loadConfigData(true));
        } else {
          setInlineSaveStatus(err.message, 'warn');
        }
      }
    };

`;
