import type { Page } from 'playwright-core';

export interface GateProbeSnapshot {
  url: string;
  title: string;
  hasVisiblePassword: boolean;
  hasQrLogin: boolean;
  captchaSignal: string | null;
  twoFactorSignal: string | null;
}

export interface GateDetectionResult {
  status: 'auth_required' | 'captcha_required';
  signal: string;
  reason: string;
  resumeHint: string;
}

// Pure ES5 browser-side probe script (safe for Playwright evaluate & CDP Runtime.evaluate, immune to tsx __name)
export const GATE_PROBE_SCRIPT = `(function() {
  function isVis(el) {
    if (!el || !el.isConnected) return false;
    var st = window.getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
    var r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }
  function isOverlay(el) {
    return Boolean(el && typeof el.closest === 'function' && el.closest('[data-airbrowse-overlay="1"]'));
  }

  var hasVisiblePassword = false;
  var pwInputs = document.querySelectorAll('input[type="password"]');
  for (var i = 0; i < pwInputs.length; i++) {
    if (!isOverlay(pwInputs[i]) && isVis(pwInputs[i])) {
      hasVisiblePassword = true;
      break;
    }
  }

  var captchaSignal = null;
  var captchaIframeSel = 'iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], iframe[src*="challenges.cloudflare"], iframe[src*="geetest"], iframe[src*="captcha"]';
  var cIframes = document.querySelectorAll(captchaIframeSel);
  for (var ci = 0; ci < cIframes.length; ci++) {
    if (!isOverlay(cIframes[ci]) && isVis(cIframes[ci])) {
      captchaSignal = 'captcha_iframe';
      break;
    }
  }
  if (!captchaSignal) {
    var cDomSel = '.g-recaptcha, .h-captcha, .cf-turnstile, .geetest_widget, .nc-container, [id*="captcha" i], [class*="captcha" i]';
    var cNodes = document.querySelectorAll(cDomSel);
    for (var cn = 0; cn < cNodes.length; cn++) {
      var node = cNodes[cn];
      if (isOverlay(node) || !isVis(node)) continue;
      var tag = node.tagName.toLowerCase();
      var rect = node.getBoundingClientRect();
      if (tag === 'input' || (rect.width >= 80 && rect.height >= 28 && rect.width <= 720)) {
        captchaSignal = 'captcha_widget';
        break;
      }
    }
  }

  var twoFactorSignal = null;
  var otpInputs = document.querySelectorAll('input[autocomplete="one-time-code"], input[name*="otp" i], input[name*="totp" i], input[id*="otp" i], input[name*="2fa" i]');
  for (var oi = 0; oi < otpInputs.length; oi++) {
    if (!isOverlay(otpInputs[oi]) && isVis(otpInputs[oi])) {
      twoFactorSignal = 'otp_input';
      break;
    }
  }
  if (!twoFactorSignal) {
    var bodyText = (document.body ? (document.body.innerText || '') : '').slice(0, 2000);
    if (/(two[- ]factor|2fa|verification code|authenticator app|双重验证|两步验证|二次验证|短信验证码|安全验证)/i.test(bodyText)) {
      var textInputs = document.querySelectorAll('input[type="text"], input[type="tel"], input[type="number"], input:not([type])');
      for (var ti = 0; ti < textInputs.length; ti++) {
        if (!isOverlay(textInputs[ti]) && isVis(textInputs[ti])) {
          twoFactorSignal = '2fa_prompt';
          break;
        }
      }
    }
  }

  var hasQrLogin = false;
  var qrNodes = document.querySelectorAll('[class*="qrcode" i], [class*="qr-login" i], [id*="qrcode" i]');
  for (var qi = 0; qi < qrNodes.length; qi++) {
    if (!isOverlay(qrNodes[qi]) && isVis(qrNodes[qi])) {
      var sample = (document.body ? (document.body.innerText || '') : '').slice(0, 1200);
      if (/(扫码登录|扫一扫登录|微信扫码|scan qr|qr code login)/i.test(sample)) {
        hasQrLogin = true;
        break;
      }
    }
  }

  return {
    url: String(location.href || ''),
    title: String(document.title || ''),
    hasVisiblePassword: hasVisiblePassword,
    hasQrLogin: hasQrLogin,
    captchaSignal: captchaSignal,
    twoFactorSignal: twoFactorSignal
  };
})()`;

const AUTH_URL_RE = /(?:^|\/)(?:login|signin|sign-in|sso|oauth2?|authorize|passport|account\/login|auth\/login)(?:\/|\?|$|#)/i;
const AUTH_HOST_RE = /(?:^|\.)(?:accounts\.google\.com|login\.microsoftonline\.com|login\.live\.com|auth0\.com|okta\.com)$/i;
const EXPLICIT_AUTH_INTENT_RE = /(?:login|log in|sign in|signin|password|passwd|username|email|otp|2fa|totp|captcha|verify|登录|登陆|密码|账号|验证码|二次验证|认证)/i;

export function detectInteractiveGate(
  snapshot: GateProbeSnapshot,
  step?: { action?: string; intent?: string; selector?: string }
): GateDetectionResult | null {
  const stepHint = `${step?.intent ?? ''} ${step?.selector ?? ''}`.trim();
  const isExplicitAuthStep = Boolean(stepHint && EXPLICIT_AUTH_INTENT_RE.test(stepHint));

  if (snapshot.captchaSignal) {
    return {
      status: 'captcha_required',
      signal: snapshot.captchaSignal,
      reason: `Detected human verification / CAPTCHA (${snapshot.captchaSignal}) on ${snapshot.url || 'current page'}. Stopped deterministically with 0 AI calls.`,
      resumeHint: 'Ask the user to complete the CAPTCHA / verification manually in the browser, then resume from this step.',
    };
  }

  if (snapshot.twoFactorSignal && !isExplicitAuthStep) {
    return {
      status: 'captcha_required',
      signal: snapshot.twoFactorSignal,
      reason: `Detected 2FA / OTP verification gate (${snapshot.twoFactorSignal}) on ${snapshot.url || 'current page'}. Stopped deterministically with 0 AI calls.`,
      resumeHint: 'Ask the user to complete 2FA / OTP verification manually in the browser, then resume from this step.',
    };
  }

  if (!isExplicitAuthStep) {
    let urlLooksLikeAuth = false;
    try {
      const parsed = new URL(snapshot.url);
      urlLooksLikeAuth = AUTH_HOST_RE.test(parsed.hostname) || AUTH_URL_RE.test(parsed.pathname);
    } catch {
      urlLooksLikeAuth = AUTH_URL_RE.test(snapshot.url);
    }

    if (urlLooksLikeAuth && (snapshot.hasVisiblePassword || snapshot.hasQrLogin)) {
      const signal = snapshot.hasQrLogin ? 'qr_login' : 'login_redirect';
      return {
        status: 'auth_required',
        signal,
        reason: `Page redirected to a login / SSO screen (${signal}) at ${snapshot.url}. Stopped deterministically with 0 AI calls.`,
        resumeHint: 'Ask the user to sign in manually in the browser tab, then tell AirBrowse to continue.',
      };
    }

    if (snapshot.hasQrLogin) {
      return {
        status: 'auth_required',
        signal: 'qr_login',
        reason: `Detected QR-code login gate on ${snapshot.url || 'current page'}. Stopped deterministically with 0 AI calls.`,
        resumeHint: 'Ask the user to scan the QR code and finish signing in, then tell AirBrowse to continue.',
      };
    }
  }

  return null;
}

export async function probeInteractiveGate(
  page: Page,
  step?: { action?: string; intent?: string; selector?: string }
): Promise<GateDetectionResult | null> {
  try {
    if (page.isClosed()) return null;
    const url = page.url();
    if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
      return null;
    }
    const snapshot = (await page.evaluate(GATE_PROBE_SCRIPT)) as GateProbeSnapshot | null;
    if (!snapshot || typeof snapshot !== 'object') return null;
    return detectInteractiveGate(snapshot, step);
  } catch {
    return null;
  }
}
