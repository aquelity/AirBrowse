import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Frame, Locator, Page } from 'playwright-core';
import type { BrowserSessionManager } from '../browser/manager.js';
import type { ResolvedConfig } from '../config/index.js';
import {
  createDecisionProvider,
  DecisionError,
  NONE_OPTION_ID,
  type DecisionProvider,
} from '../decision/index.js';
import { distillPage, type DistilledCandidate } from '../distiller/index.js';
import { probeInteractiveGate } from '../distiller/gate-detector.js';
import { extractStructuredTable, formatCompactTableMarkdown, type ExtractedTableData } from '../distiller/table-reader.js';
import {
  appendTelemetryEvent,
  estimateDecisionCostUsd,
  extractSafeDomain,
} from '../telemetry/store.js';
import type {
  BrowserStepInput,
  ExecutionMetrics,
  RunStepsResult,
  SingleStepResult,
  StepAlternative,
  StepExpectation,
  StepStatus,
  VerificationOutcome,
} from './types.js';

export * from './types.js';

// Pure browser-side form inspector script (stringified to avoid tsx/esbuild __name injection)
export const BROWSER_FORM_READ_SCRIPT = `(function(scopeText) {
  function clean(s, max) {
    return String(s || '').replace(/\\s+/g, ' ').trim().slice(0, max || 120);
  }
  function isVisible(el) {
    var style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    var rect = el.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1;
  }
  function isSensitive(el, label) {
    var tag = el.tagName.toLowerCase();
    var type = tag === 'input' ? (el.getAttribute('type') || '').toLowerCase() : '';
    if (type === 'password') return true;
    var style = window.getComputedStyle(el);
    var textSec = style.webkitTextSecurity || (style.getPropertyValue && style.getPropertyValue('-webkit-text-security'));
    if (textSec && textSec !== 'none') return true;
    var ac = (el.getAttribute('autocomplete') || '').toLowerCase();
    if (/current-password|new-password|one-time-code|cc-number|cc-csc/.test(ac)) return true;
    var hay = (label + ' ' + (el.getAttribute('name') || '') + ' ' + (el.getAttribute('id') || '') + ' ' + (el.getAttribute('placeholder') || '') + ' ' + ac).toLowerCase();
    return /password|passwd|pwd|passcode|secret|api[_-]?key|access[_-]?token|private[_-]?key|\\botp\\b|\\bcvv\\b|\\bcvc\\b|\\bpin\\b|token|密码|口令|验证码|安全码|私钥|密钥|卡号/.test(hay);
  }
  function getLabel(el) {
    var aria = clean(el.getAttribute('aria-label') || el.getAttribute('title'), 80);
    if (aria) return aria;
    var id = el.getAttribute('id');
    if (id) {
      var lbl = document.querySelector('label[for="' + CSS.escape(id) + '"]');
      if (lbl) return clean(lbl.textContent, 80);
    }
    var pLbl = el.closest('label');
    if (pLbl) return clean(pLbl.textContent, 80);
    var ph = clean(el.getAttribute('placeholder'), 60);
    if (ph) return ph;
    return clean(el.getAttribute('name') || el.getAttribute('id'), 60) || el.tagName.toLowerCase();
  }
  function getFieldError(el) {
    var describedBy = el.getAttribute('aria-describedby');
    if (describedBy) {
      var errEl = document.getElementById(describedBy);
      if (errEl && isVisible(errEl)) {
        var txt = clean(errEl.textContent, 100);
        if (txt) return txt;
      }
    }
    if (el.getAttribute('aria-invalid') === 'true') {
      var parent = el.parentElement;
      if (parent) {
        var msg = parent.querySelector('[role="alert"], .error, .invalid-feedback, [class*="error"]');
        if (msg && isVisible(msg)) return clean(msg.textContent, 100);
      }
      return 'invalid';
    }
    return '';
  }

  var root = document.body;
  var scopeMatched = !scopeText;
  if (scopeText) {
    var trimmedScope = String(scopeText).trim();
    try {
      var bySelector = document.querySelector(trimmedScope);
      if (bySelector && isVisible(bySelector)) {
        root = bySelector;
        scopeMatched = true;
      }
    } catch (e) {
      // Not a CSS selector; fall through to text match
    }
    if (!scopeMatched) {
      var lower = trimmedScope.toLowerCase();
      var sections = Array.from(document.querySelectorAll('form, [role="dialog"], main, section, article'));
      var matched = sections.find(function(el) {
        return isVisible(el) && (el.textContent || '').toLowerCase().indexOf(lower) !== -1;
      });
      if (matched) {
        root = matched;
        scopeMatched = true;
      }
    }
  }

  var lines = [];
  var fieldSelector = 'input:not([type="hidden"]), textarea, select, [contenteditable="true"], [role="textbox"], [role="combobox"], [role="radio"], [role="checkbox"], [role="switch"]';
  var seen = new Set();
  var fields = Array.from(root.querySelectorAll(fieldSelector)).filter(function(el) {
    if (!isVisible(el)) return false;
    if (seen.has(el)) return false;
    seen.add(el);
    return true;
  });

  lines.push('=== FORM FIELDS (' + fields.length + ') ===');
  for (var i = 0; i < fields.length; i++) {
    var el = fields[i];
    var tag = el.tagName.toLowerCase();
    var type = tag === 'input' ? (el.getAttribute('type') || 'text').toLowerCase() : (el.isContentEditable ? 'richtext' : (el.getAttribute('role') || tag));
    var label = getLabel(el);
    var sensitive = isSensitive(el, label);
    var val = '';
    if (type === 'checkbox' || type === 'radio' || type === 'switch') {
      var isChecked = Boolean(el.checked) || el.getAttribute('aria-checked') === 'true';
      val = isChecked ? 'checked' : 'unchecked';
    } else if (tag === 'select') {
      var sel = el;
      var opt = sel.options && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
      val = opt ? clean(opt.textContent, 80) : clean(sel.value, 80);
    } else if (el.isContentEditable) {
      val = sensitive ? '***' : String(el.innerText || '').trim().slice(0, 400);
    } else {
      val = sensitive ? '***' : String(el.value || '').slice(0, 400);
    }

    var req = Boolean(el.required) || el.getAttribute('aria-required') === 'true';
    var maxLen = typeof el.maxLength === 'number' && el.maxLength > 0 ? el.maxLength : 0;
    var disabled = Boolean(el.disabled) || el.getAttribute('aria-disabled') === 'true';
    var err = getFieldError(el);

    var parts = ['[' + type + '] ' + label];
    parts.push('value=' + JSON.stringify(val));
    if (maxLen > 0) parts.push('len=' + val.length + '/' + maxLen);
    if (req) parts.push('required');
    if (disabled) parts.push('disabled');
    if (err) parts.push('error=' + JSON.stringify(err));
    lines.push(parts.join(' | '));
  }

  var alerts = Array.from(root.querySelectorAll('[role="alert"], .error-message, [class*="error-text"]'))
    .filter(isVisible)
    .map(function(a) { return clean(a.textContent, 120); })
    .filter(Boolean)
    .slice(0, 8);
  if (alerts.length > 0) {
    lines.push('');
    lines.push('=== VALIDATION / ALERTS ===');
    alerts.forEach(function(a) { lines.push('- ' + a); });
  }

  var buttons = Array.from(root.querySelectorAll('button, input[type="submit"], [role="button"]'))
    .filter(isVisible)
    .slice(0, 16)
    .map(function(b) {
      var bName = clean(b.getAttribute('aria-label') || b.innerText || b.textContent || b.value, 50);
      if (!bName) return '';
      var bDisabled = Boolean(b.disabled) || b.getAttribute('aria-disabled') === 'true';
      return '[button] ' + bName + ' | ' + (bDisabled ? 'disabled' : 'enabled');
    })
    .filter(Boolean);
  if (buttons.length > 0) {
    lines.push('');
    lines.push('=== ACTION BUTTONS ===');
    buttons.forEach(function(b) { lines.push(b); });
  }

  var rawHtmlLen = document.body ? document.body.innerHTML.length : 0;
  var rawTextLen = document.body ? (document.body.innerText || '').length : 0;
  return {
    text: lines.join('\\n'),
    rawBytes: Math.max(rawTextLen * 2, Math.min(rawHtmlLen, 120000)),
    scopeMatched: scopeMatched
  };
})`;

function normalizeLabel(text: string): string {
  return text
    .replace(/[\s\u00a0]+/g, ' ')
    .replace(/[*：:]+$/g, '')
    .trim()
    .toLowerCase();
}

function stripActionBoilerplate(intent: string): string {
  return normalizeLabel(
    intent
      .replace(/^(click|tap|press|fill|enter|input|type|select|choose|check|toggle|upload|点击|点按|输入|填写|填入|选择|勾选|切换|上传)\s*/i, '')
      .replace(/\s*(button|btn|input|field|textbox|textarea|checkbox|radio|switch|tab|link|按钮|输入框|文本框|字段|选项|开关)$/i, '')
  );
}

function summarizePlaywrightError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const firstLine = raw.split('\n')[0]?.trim() || raw;
  if (/intercepts pointer events|another element would receive the click/i.test(raw)) {
    return `Element is covered/intercepted by another overlay or modal (${firstLine.slice(0, 140)})`;
  }
  if (/element is not enabled|is disabled/i.test(raw)) {
    return 'Element is currently disabled (consider waiting with action="wait", waitFor="enabled")';
  }
  if (/element is not visible|waiting for.*visible/i.test(raw)) {
    return `Element is not visible in the viewport (${firstLine.slice(0, 140)})`;
  }
  if (/detached from the dom/i.test(raw)) {
    return `Element detached from DOM during action (${firstLine.slice(0, 140)})`;
  }
  return firstLine.slice(0, 220);
}

const BLOCKED_UPLOAD_HOME_DIRS = ['.airbrowse', '.smartbrowse', '.ssh', '.aws', '.gnupg', '.config'];

export function assertSafeUploadPath(rawPath: string): string {
  const resolved = path.resolve(rawPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Upload file not found: ${resolved}`);
  }
  const realPath = fs.realpathSync(resolved);
  const homeDir = os.homedir();
  for (const dirName of BLOCKED_UPLOAD_HOME_DIRS) {
    const blockedRoot = path.join(homeDir, dirName);
    let blockedReal = blockedRoot;
    try {
      blockedReal = fs.realpathSync(blockedRoot);
    } catch {
      // Directory may not exist yet; fall back to lexical path
    }
    const rel = path.relative(blockedReal, realPath);
    if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
      throw new Error(`Upload blocked: sensitive directory (${dirName}) is not allowed`);
    }
  }
  return realPath;
}

async function preflightLocatorCheck(
  locator: Locator,
  step: BrowserStepInput,
  timeoutMs = 1500
): Promise<string | undefined> {
  if (step.action === 'wait' || step.action === 'scroll' || step.action === 'press') {
    return undefined;
  }
  const targetLabel = step.selector ?? step.intent ?? '';
  const deadline = Date.now() + Math.max(300, Math.min(timeoutMs, 1500));
  let lastErr: string | undefined;

  while (true) {
    const count = await locator.count().catch(() => 0);
    if (count === 0) {
      lastErr = step.action === 'upload'
        ? `Upload target "${targetLabel}" not found in DOM`
        : `Target "${targetLabel}" not found in DOM`;
    } else if (step.action === 'upload') {
      return undefined;
    } else {
      const visible = await locator.isVisible({ timeout: 200 }).catch(() => false);
      if (!visible) {
        lastErr = `Target "${targetLabel}" exists in DOM but is currently hidden/not visible`;
      } else {
        const disabled = await locator.isDisabled({ timeout: 200 }).catch(() => false);
        if (disabled) {
          lastErr = `Target "${targetLabel}" is currently disabled (use action="wait", waitFor="enabled" if it enables asynchronously)`;
        } else {
          return undefined;
        }
      }
    }

    if (Date.now() >= deadline) {
      return lastErr;
    }
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
}

async function capturePageFeedback(page: Page, beforeUrl: string): Promise<string[] | undefined> {
  const notes: string[] = [];
  const afterUrl = page.url();
  if (beforeUrl && afterUrl && afterUrl !== beforeUrl) {
    notes.push(`URL changed to ${afterUrl}`);
  }
  const alerts = await page
    .evaluate(() => {
      const selectors = [
        '[role="alert"]',
        '[aria-live="assertive"]',
        '.ant-message-notice',
        '.ant-notification-notice',
        '.el-message',
        '.Toastify__toast',
        '.toast',
      ];
      const out: string[] = [];
      const seen = new Set<string>();
      for (const el of Array.from(document.querySelectorAll(selectors.join(',')))) {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        if (text && !seen.has(text)) {
          seen.add(text);
          out.push(text);
          if (out.length >= 3) break;
        }
      }
      return out;
    })
    .catch(() => [] as string[]);
  for (const msg of alerts) {
    notes.push(msg);
  }
  return notes.length > 0 ? notes : undefined;
}

function findUniqueDeterministicMatch(
  candidates: DistilledCandidate[],
  intent: string | undefined,
  action: BrowserStepInput['action']
): DistilledCandidate | undefined {
  if (!intent) return undefined;
  const rawTarget = normalizeLabel(intent);
  const cleanedTarget = stripActionBoilerplate(intent);
  if (!rawTarget && !cleanedTarget) return undefined;

  const isCompatible = (c: DistilledCandidate): boolean => {
    if (c.disabled && action !== 'wait') return false;
    if (action === 'fill') {
      return c.tagName === 'input' || c.tagName === 'textarea' || c.role === 'textbox';
    }
    if (action === 'upload') {
      return c.inputType === 'file' || c.role === 'file' || c.role === 'button' || c.tagName === 'button';
    }
    if (action === 'select') {
      return c.tagName === 'select' || c.role === 'combobox';
    }
    if (action === 'check') {
      return c.role === 'checkbox' || c.role === 'radio' || c.role === 'switch';
    }
    return true;
  };

  const compatible = candidates.filter(isCompatible);
  const exactRaw = compatible.filter((c) => normalizeLabel(c.name) === rawTarget);
  if (exactRaw.length === 1) return exactRaw[0];

  if (cleanedTarget && cleanedTarget !== rawTarget) {
    const exactCleaned = compatible.filter((c) => normalizeLabel(c.name) === cleanedTarget);
    if (exactCleaned.length === 1) return exactCleaned[0];
  }

  return undefined;
}

function resolveFrame(page: Page, frameIndex: number): Frame | undefined {
  const frames = page.frames();
  return frames[frameIndex];
}

async function verifyTargetFreshness(
  frame: Frame,
  candidate: DistilledCandidate,
  allowHiddenOrDisabled = false
): Promise<{ ok: boolean; locator: Locator; reason?: string }> {
  const locator = frame.locator(`[data-sb-id="${candidate.id}"]`).first();
  try {
    if (!allowHiddenOrDisabled) {
      const visible = await locator.isVisible({ timeout: 500 });
      if (!visible) {
        return { ok: false, locator, reason: `Target ${candidate.id} is no longer visible` };
      }
      const disabled = await locator.isDisabled({ timeout: 500 }).catch(() => false);
      if (disabled) {
        return { ok: false, locator, reason: `Target ${candidate.id} is currently disabled` };
      }
    }
    const tag = await locator.evaluate((el) => el.tagName.toLowerCase()).catch(() => '');
    if (tag && tag !== candidate.fingerprint.tagName) {
      return {
        ok: false,
        locator,
        reason: `Target ${candidate.id} tag changed (${candidate.fingerprint.tagName} -> ${tag})`,
      };
    }
    return { ok: true, locator };
  } catch {
    return { ok: false, locator, reason: `Target ${candidate.id} detached from DOM` };
  }
}

async function waitForCondition(
  page: Page,
  locator: Locator | null,
  step: BrowserStepInput,
  defaultTimeoutMs: number
): Promise<string> {
  const waitMs = Math.max(200, Math.min(step.timeoutMs ?? 5000, Math.min(defaultTimeoutMs, 15000)));
  const kind = step.waitFor ?? (locator ? 'enabled' : step.value ? 'text_visible' : 'ms');

  if (kind === 'ms') {
    const sleepMs = Math.max(100, Math.min(Number(step.value) || step.timeoutMs || 1000, 5000));
    await new Promise((resolve) => setTimeout(resolve, sleepMs));
    return `Waited ${sleepMs}ms`;
  }

  if (kind === 'url_contains') {
    const needle = step.value ?? '';
    if (!needle) throw new Error('wait(url_contains) requires value');
    await page.waitForURL((u) => u.toString().includes(needle), { timeout: waitMs });
    return `URL matched "${needle}"`;
  }

  if (kind === 'text_visible') {
    const needle = step.value ?? step.intent ?? '';
    if (!needle) throw new Error('wait(text_visible) requires value');
    await page.getByText(needle, { exact: false }).first().waitFor({ state: 'visible', timeout: waitMs });
    return `Text "${needle}" became visible`;
  }

  if (kind === 'text_hidden') {
    const needle = step.value ?? step.intent ?? '';
    if (!needle) throw new Error('wait(text_hidden) requires value');
    await page.getByText(needle, { exact: false }).first().waitFor({ state: 'hidden', timeout: waitMs });
    return `Text "${needle}" disappeared`;
  }

  if (kind === 'modal_closed') {
    const modalLoc = page.locator('[aria-modal="true"], dialog[open], .ant-modal, .el-dialog').first();
    await modalLoc.waitFor({ state: 'hidden', timeout: waitMs }).catch(async () => {
      const stillVis = await modalLoc.isVisible().catch(() => false);
      if (stillVis) {
        throw new Error(`Modal did not close within ${waitMs}ms`);
      }
    });
    return 'Modal closed';
  }

  if (kind === 'enabled') {
    if (!locator) throw new Error('wait(enabled) requires a target selector or intent');
    const deadline = Date.now() + waitMs;
    while (Date.now() < deadline) {
      const disabled = await locator.isDisabled({ timeout: 300 }).catch(() => true);
      if (!disabled) {
        return 'Target became enabled';
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    throw new Error(`Target remained disabled after ${waitMs}ms`);
  }

  throw new Error(`Unsupported waitFor condition: ${kind}`);
}

async function performPlaywrightAction(
  page: Page,
  locator: Locator | null,
  step: BrowserStepInput,
  timeoutMs: number
): Promise<string | undefined> {
  if (step.action === 'wait') {
    return waitForCondition(page, locator, step, timeoutMs);
  }

  if (step.action === 'scroll') {
    if (locator) {
      await locator.scrollIntoViewIfNeeded({ timeout: timeoutMs });
    } else {
      const delta = step.value === 'up' ? -600 : 600;
      await page.mouse.wheel(0, delta);
    }
    return undefined;
  }

  if (step.action === 'press') {
    const key = step.key || step.value || 'Enter';
    if (locator) {
      await locator.press(key, { timeout: timeoutMs });
    } else {
      await page.keyboard.press(key);
    }
    return undefined;
  }

  if (!locator) {
    throw new Error(`Action "${step.action}" requires a resolved target element.`);
  }

  if (step.action === 'upload') {
    const rawFiles = step.files && step.files.length > 0
      ? step.files
      : step.value
        ? [step.value]
        : [];
    if (rawFiles.length === 0) {
      throw new Error('Action "upload" requires files (array of local file paths) or value.');
    }
    const resolvedFiles = rawFiles.map((f) => assertSafeUploadPath(f));

    const isDirectFileInput = await locator
      .evaluate((el) => el.tagName.toLowerCase() === 'input' && (el.getAttribute('type') || '').toLowerCase() === 'file')
      .catch(() => false);

    if (isDirectFileInput) {
      await locator.setInputFiles(resolvedFiles, { timeout: timeoutMs });
    } else {
      const nestedFileInput = locator.locator('input[type="file"]').first();
      const hasNested = (await nestedFileInput.count().catch(() => 0)) > 0;
      if (hasNested) {
        await nestedFileInput.setInputFiles(resolvedFiles, { timeout: timeoutMs });
      } else {
        const [fileChooser] = await Promise.all([
          page.waitForEvent('filechooser', { timeout: Math.min(timeoutMs, 8000) }),
          locator.click({ timeout: timeoutMs }),
        ]);
        await fileChooser.setFiles(resolvedFiles);
      }
    }

    const names = resolvedFiles.map((f) => path.basename(f)).join(', ');
    return `Uploaded ${resolvedFiles.length} file(s): ${names}`;
  }

  if (step.action === 'click') {
    await locator.click({ timeout: timeoutMs });
    return undefined;
  }

  if (step.action === 'fill') {
    const textValue = step.value ?? '';
    const isRichText = await locator
      .evaluate((el) => {
        const tag = el.tagName.toLowerCase();
        return tag !== 'input' && tag !== 'textarea' && Boolean((el as HTMLElement).isContentEditable);
      })
      .catch(() => false);

    if (isRichText) {
      await locator.click({ timeout: timeoutMs });
      const selectAllKey = process.platform === 'darwin' ? 'Meta+A' : 'Control+A';
      await page.keyboard.press(selectAllKey);
      await page.keyboard.press('Backspace');

      // Normalize double newlines to single paragraph breaks in block-based contenteditable editors
      const normalized = textValue.replace(/\r\n/g, '\n').replace(/\n{2,}/g, '\n');
      const lines = normalized.split('\n');
      for (let i = 0; i < lines.length; i += 1) {
        if (lines[i]) {
          await page.keyboard.insertText(lines[i]);
        }
        if (i < lines.length - 1) {
          await page.keyboard.press('Enter');
        }
      }

      const readBack = await locator
        .evaluate((el) => {
          const text = ((el as HTMLElement).innerText || '').trim();
          const lineCount = text ? text.split(/\n+/).filter(Boolean).length : 0;
          return { chars: text.length, lines: lineCount };
        })
        .catch(() => ({ chars: textValue.length, lines: lines.length }));
      return `Filled rich text (${readBack.chars} chars, ${readBack.lines} paragraphs)`;
    }

    await locator.fill(textValue, { timeout: timeoutMs });
    return undefined;
  }

  if (step.action === 'select') {
    await locator.selectOption(step.value ?? '', { timeout: timeoutMs });
    const selectedText = await locator
      .evaluate((el) => {
        const sel = el as HTMLSelectElement;
        const opt = sel.options && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
        return opt ? (opt.textContent || opt.value || '').trim() : sel.value;
      })
      .catch(() => step.value ?? '');
    return selectedText ? `Selected "${selectedText}"` : undefined;
  }

  if (step.action === 'check') {
    const desired = step.value !== 'false' && step.value !== 'unchecked';
    if (desired) {
      await locator.check({ timeout: timeoutMs });
    } else {
      await locator.uncheck({ timeout: timeoutMs });
    }
    return undefined;
  }

  return undefined;
}

async function settleAfterAction(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded', { timeout: 1500 }).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 180));
}

async function checkExpectation(
  page: Page,
  expectation: StepExpectation | undefined,
  timeoutMs: number,
  actionEvidence?: string
): Promise<VerificationOutcome> {
  if (!expectation) {
    return actionEvidence
      ? { status: 'passed', evidence: actionEvidence }
      : { status: 'skipped', evidence: 'No explicit expectation provided' };
  }
  const waitMs = Math.min(timeoutMs, 4000);
  try {
    if (expectation.kind === 'url_contains') {
      await page.waitForURL((url) => url.toString().includes(expectation.value), {
        timeout: waitMs,
      });
      return { status: 'passed', evidence: `URL contains "${expectation.value}"` };
    }
    if (expectation.kind === 'text_visible') {
      await page.getByText(expectation.value, { exact: false }).first().waitFor({
        state: 'visible',
        timeout: waitMs,
      });
      return { status: 'passed', evidence: `Text "${expectation.value}" is visible` };
    }
    if (expectation.kind === 'element_visible') {
      await page.locator(expectation.value).first().waitFor({
        state: 'visible',
        timeout: waitMs,
      });
      return { status: 'passed', evidence: `Element "${expectation.value}" is visible` };
    }
    return { status: 'skipped', evidence: 'Unsupported expectation kind' };
  } catch {
    return {
      status: 'failed',
      evidence: `Expectation ${expectation.kind}("${expectation.value}") not satisfied within ${waitMs}ms`,
    };
  }
}

function mapDecisionErrorStatus(error: DecisionError): StepStatus {
  if (error.code === 'PROVIDER_NOT_CONFIGURED') {
    return 'provider_not_configured';
  }
  return 'provider_unavailable';
}

export class SmartBrowseRunner {
  constructor(
    private readonly sessions: BrowserSessionManager,
    private readonly providerFactory: (config: ResolvedConfig) => DecisionProvider = createDecisionProvider
  ) {}

  async executeSingleStep(
    config: ResolvedConfig,
    pageId: string | undefined,
    step: BrowserStepInput
  ): Promise<{ result: SingleStepResult; metrics: ExecutionMetrics }> {
    const start = Date.now();
    const resolvedPageId = typeof this.sessions.resolvePageId === 'function'
      ? await this.sessions.resolvePageId(config, pageId)
      : pageId;
    const { result, currentUrl, pageState } = await this.sessions.runExclusive(resolvedPageId, async (page, state) => {
      const beforeUrl = page.url();
      const beforeDiagSeq = state.nextDiagSeq;
      if (typeof this.sessions.consumeUserInterrupt === 'function' && (await this.sessions.consumeUserInterrupt())) {
        return {
          result: {
            status: 'user_interrupted' as StepStatus,
            action: step.action,
            deterministic: true,
            verification: { status: 'skipped' as const, evidence: 'Paused by user from Companion Extension' },
            reason: 'User paused AI execution to take over manually.',
            resumeHint: 'Wait for the user to finish manual actions or confirm before resuming.',
            decisionCalls: 0,
            decisionInputTokens: 0,
            rawSnapshotBytes: 0,
            latencyMs: Date.now() - start,
          },
          currentUrl: page.url(),
          pageState: state,
        };
      }
      if (typeof this.sessions.publishTaskPulse === 'function') {
        void this.sessions.publishTaskPulse(state, {
          active: true,
          status: 'running',
          stepSummary: step.intent || step.action,
          stepIndex: 1,
          totalSteps: 1,
          url: beforeUrl,
        });
      }
      if ((step.onDialog || step.dialogText !== undefined) && typeof this.sessions.setDialogPolicy === 'function') {
        await this.sessions.setDialogPolicy(state, {
          action: step.onDialog ?? 'accept',
          promptText: step.dialogText,
        });
      }
      let stepRes: SingleStepResult;
      try {
        stepRes = await this.runStepOnPage(config, page, state.observationVersion, step);
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        if (/USER_INTERRUPTED/i.test(errMsg)) {
          stepRes = {
            status: 'user_interrupted',
            action: step.action,
            deterministic: true,
            verification: { status: 'skipped', evidence: 'Paused by user from Companion Extension' },
            reason: 'User paused AI execution to take over manually.',
            resumeHint: 'Wait for the user to finish manual actions or confirm before resuming.',
            decisionCalls: 0,
            decisionInputTokens: 0,
            rawSnapshotBytes: 0,
            latencyMs: Date.now() - start,
          };
        } else {
          throw err;
        }
      } finally {
        if (typeof this.sessions.setDialogPolicy === 'function') {
          await this.sessions.setDialogPolicy(state, undefined);
        }
      }
      if (typeof this.sessions.publishTaskPulse === 'function') {
        const isGate = stepRes.status === 'auth_required' || stepRes.status === 'captcha_required';
        void this.sessions.publishTaskPulse(state, {
          active: false,
          status: isGate ? stepRes.status : 'idle',
          stepSummary: isGate ? (stepRes.reason ?? '') : '',
          url: page.url(),
        });
      }
      state.observationVersion += 1;
      let activePage = page;
      let activeState = state;
      if (!step.dryRun) {
        const dialogs = typeof this.sessions.collectDialogs === 'function'
          ? await this.sessions.collectDialogs(state, { sinceSeq: beforeDiagSeq, maxItems: 5 })
          : undefined;
        if (dialogs && dialogs.length > 0) stepRes.dialogs = dialogs;
        if (
          stepRes.status === 'completed' &&
          step.followNewTab !== false &&
          (step.action === 'click' || step.action === 'press') &&
          typeof this.sessions.consumeOpenedTab === 'function'
        ) {
          const childState = await this.sessions.consumeOpenedTab(state, config, 250);
          if (childState) {
            await childState.page.waitForLoadState('domcontentloaded', { timeout: 4000 }).catch(() => {});
            activePage = childState.page;
            activeState = childState;
            stepRes.openedTab = {
              pageId: childState.pageId,
              url: childState.page.url(),
              title: await childState.page.title().catch(() => ''),
            };
          }
        }
        if (stepRes.status === 'completed') {
          stepRes.pageFeedback = await capturePageFeedback(activePage, beforeUrl);
        }
        const diagnostics = this.sessions.collectDiagnostics(activeState, { sinceSeq: beforeDiagSeq, maxItems: 5 });
        if (diagnostics) stepRes.diagnostics = diagnostics;
        const downloads = await this.sessions.collectDownloads(activeState, { sinceSeq: beforeDiagSeq, waitMs: 3000, maxItems: 5 });
        if (downloads) stepRes.downloads = downloads;
      }
      return { result: stepRes, currentUrl: activePage.url(), pageState: activeState };
    });

    const returnedBytes = Buffer.byteLength(JSON.stringify(result), 'utf-8');
    const savedBytes = Math.max(0, result.rawSnapshotBytes - returnedBytes);
    const deltaTokens = Math.round(savedBytes / 4);
    if (deltaTokens > 0 && typeof this.sessions.recordTabSavedTokens === 'function') {
      void this.sessions.recordTabSavedTokens(pageState, deltaTokens, config);
    }
    const payloadReductionPct =
      result.rawSnapshotBytes > 0
        ? Number(((savedBytes / result.rawSnapshotBytes) * 100).toFixed(1))
        : 0;
    const estimatedDecisionCostUsd = estimateDecisionCostUsd(
      result.decisionCalls > 0 ? config.provider : 'none',
      result.decisionInputTokens
    );

    const metrics: ExecutionMetrics = {
      stepsExecuted: 1,
      savedMainModelTurns: 0,
      deterministicSteps: result.deterministic ? 1 : 0,
      decisionCalls: result.decisionCalls,
      decisionInputTokens: result.decisionInputTokens,
      rawSnapshotBytes: result.rawSnapshotBytes,
      returnedBytes,
      payloadReductionPct,
      estimatedDecisionCostUsd,
      latencyMs: Date.now() - start,
    };

    if (config.ui.statsEnabled) {
      appendTelemetryEvent(config.metricsPath, {
        ts: new Date().toISOString(),
        tool: 'browser_act',
        domain: extractSafeDomain(currentUrl, config.ui.recordDomain),
        status: result.status,
        stepsExecuted: metrics.stepsExecuted,
        savedMainModelTurns: metrics.savedMainModelTurns,
        deterministicSteps: metrics.deterministicSteps,
        rawSnapshotBytes: metrics.rawSnapshotBytes,
        returnedBytes: metrics.returnedBytes,
        provider: result.decisionCalls > 0 ? config.provider : 'none',
        model: result.decisionCalls > 0 ? config.model : 'deterministic',
        decisionCalls: metrics.decisionCalls,
        decisionInputTokens: metrics.decisionInputTokens,
        distilledTokens: result.distilledTokens ?? metrics.decisionInputTokens,
        estimatedCostUsd: metrics.estimatedDecisionCostUsd,
        latencyMs: metrics.latencyMs,
      });
    }

    return { result, metrics };
  }

  async runSteps(
    config: ResolvedConfig,
    options: {
      pageId?: string;
      steps: BrowserStepInput[];
      maxSteps?: number;
      maxDecisionCalls?: number;
      timeoutMs?: number;
    }
  ): Promise<RunStepsResult> {
    const start = Date.now();
    const maxSteps = Math.min(options.maxSteps ?? config.tuning.defaultMaxSteps, 25);
    const maxDecisionCalls = options.maxDecisionCalls ?? maxSteps * 2;
    const overallTimeoutMs = options.timeoutMs ?? maxSteps * config.tuning.actionTimeoutMs + 15000;

    const completedSteps: RunStepsResult['completedSteps'] = [];
    let deterministicSteps = 0;
    let totalDecisionCalls = 0;
    let totalDecisionInputTokens = 0;
    let totalDistilledTokens = 0;
    let totalRawSnapshotBytes = 0;
    let finalStatus: StepStatus = 'completed';
    let stoppedAtStep: number | undefined;
    let stopReason: string | undefined;
    let alternatives: StepAlternative[] | undefined;

    let pageFeedback: string[] | undefined;
    let diagnostics: RunStepsResult['diagnostics'];
    let downloads: RunStepsResult['downloads'];
    const collectedDialogs: NonNullable<RunStepsResult['dialogs']> = [];
    let openedTab: RunStepsResult['openedTab'];
    let resumeHint: string | undefined;
    const resolvedPageId = typeof this.sessions.resolvePageId === 'function'
      ? await this.sessions.resolvePageId(config, options.pageId)
      : options.pageId;
    const { currentUrl, pageState } = await this.sessions.runExclusive(resolvedPageId, async (page, state) => {
      let activePage = page;
      let activeState = state;
      const beforeUrl = activePage.url();
      const beforeDiagSeq = activeState.nextDiagSeq;
      const stepsToRun = options.steps.slice(0, maxSteps);
      for (let i = 0; i < stepsToRun.length; i += 1) {
        if (Date.now() - start > overallTimeoutMs) {
          finalStatus = 'budget_exceeded';
          stoppedAtStep = i;
          stopReason = `Overall timeout budget (${overallTimeoutMs}ms) exceeded before step ${i + 1}`;
          break;
        }
        if (totalDecisionCalls >= maxDecisionCalls) {
          finalStatus = 'budget_exceeded';
          stoppedAtStep = i;
          stopReason = `Decision call budget (${maxDecisionCalls}) exhausted before step ${i + 1}`;
          break;
        }

        if (typeof this.sessions.consumeUserInterrupt === 'function' && (await this.sessions.consumeUserInterrupt())) {
          finalStatus = 'user_interrupted';
          stoppedAtStep = i;
          stopReason = 'User paused AI execution to take over manually.';
          resumeHint = 'Wait for the user to finish manual actions or confirm before resuming.';
          break;
        }

        const step = stepsToRun[i];
        const stepBeforeUrl = activePage.url();
        const stepBeforeDiagSeq = activeState.nextDiagSeq;
        if (typeof this.sessions.publishTaskPulse === 'function') {
          void this.sessions.publishTaskPulse(activeState, {
            active: true,
            status: 'running',
            stepSummary: step.intent || step.action,
            stepIndex: i + 1,
            totalSteps: stepsToRun.length,
            url: stepBeforeUrl,
          });
        }
        if ((step.onDialog || step.dialogText !== undefined) && typeof this.sessions.setDialogPolicy === 'function') {
          await this.sessions.setDialogPolicy(activeState, {
            action: step.onDialog ?? 'accept',
            promptText: step.dialogText,
          });
        }
        let stepRes: SingleStepResult;
        try {
          stepRes = await this.runStepOnPage(config, activePage, activeState.observationVersion, step);
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          if (/USER_INTERRUPTED/i.test(errMsg)) {
            stepRes = {
              status: 'user_interrupted',
              action: step.action,
              deterministic: true,
              verification: { status: 'skipped', evidence: 'Paused by user from Companion Extension' },
              reason: 'User paused AI execution to take over manually.',
              resumeHint: 'Wait for the user to finish manual actions or confirm before resuming.',
              decisionCalls: 0,
              decisionInputTokens: 0,
              rawSnapshotBytes: 0,
              latencyMs: Date.now() - start,
            };
          } else {
            throw err;
          }
        } finally {
          if (typeof this.sessions.setDialogPolicy === 'function') {
            await this.sessions.setDialogPolicy(activeState, undefined);
          }
        }
        activeState.observationVersion += 1;
        if (typeof this.sessions.collectDialogs === 'function') {
          const stepDialogs = await this.sessions.collectDialogs(activeState, { sinceSeq: stepBeforeDiagSeq, maxItems: 5 });
          if (stepDialogs && stepDialogs.length > 0) {
            collectedDialogs.push(...stepDialogs);
          }
        }

        totalDecisionCalls += stepRes.decisionCalls;
        totalDecisionInputTokens += stepRes.decisionInputTokens;
        totalDistilledTokens += stepRes.distilledTokens ?? stepRes.decisionInputTokens;
        totalRawSnapshotBytes += stepRes.rawSnapshotBytes;
        if (stepRes.deterministic) {
          deterministicSteps += 1;
        }

        if (stepRes.status !== 'completed') {
          finalStatus = stepRes.status;
          stoppedAtStep = i;
          stopReason = stepRes.reason ?? `Step ${i + 1} stopped with status ${stepRes.status}`;
          resumeHint = stepRes.resumeHint;
          alternatives = stepRes.alternatives;
          break;
        }

        completedSteps.push({
          stepIndex: i,
          action: step.action,
          target: stepRes.target,
          deterministic: stepRes.deterministic,
          verification: stepRes.verification,
        });

        if (
          step.followNewTab !== false &&
          (step.action === 'click' || step.action === 'press') &&
          typeof this.sessions.consumeOpenedTab === 'function'
        ) {
          const childState = await this.sessions.consumeOpenedTab(activeState, config, 250);
          if (childState) {
            await childState.page.waitForLoadState('domcontentloaded', { timeout: 4000 }).catch(() => {});
            activePage = childState.page;
            activeState = childState;
            openedTab = {
              pageId: childState.pageId,
              url: childState.page.url(),
              title: await childState.page.title().catch(() => ''),
            };
            continue;
          }
        }

        const isNonNavAction =
          step.action === 'fill' || step.action === 'select' || step.action === 'check' || step.action === 'press';
        const stepAfterUrl = activePage.url();
        if (
          isNonNavAction &&
          step.expect?.kind !== 'url_contains' &&
          stepAfterUrl !== stepBeforeUrl &&
          i < stepsToRun.length - 1
        ) {
          finalStatus = 'stale_target';
          stoppedAtStep = i + 1;
          stopReason = `Unexpected navigation after step ${i + 1} (${step.action}: ${stepBeforeUrl} -> ${stepAfterUrl}); stopped before step ${i + 2} to avoid acting on the wrong page`;
          break;
        }
      }

      if (finalStatus === 'completed' && options.steps.length > maxSteps) {
        finalStatus = 'budget_exceeded';
        stoppedAtStep = maxSteps;
        stopReason = `Step limit (${maxSteps}) reached with ${options.steps.length - maxSteps} remaining steps`;
      }

      if (typeof this.sessions.publishTaskPulse === 'function') {
        const isGate = finalStatus === 'auth_required' || finalStatus === 'captcha_required';
        void this.sessions.publishTaskPulse(activeState, {
          active: false,
          status: isGate ? finalStatus : 'idle',
          stepSummary: isGate ? (stopReason ?? '') : '',
          url: activePage.url(),
        });
      }
      pageFeedback = await capturePageFeedback(activePage, beforeUrl);
      diagnostics = this.sessions.collectDiagnostics(activeState, { sinceSeq: beforeDiagSeq, maxItems: 6 });
      downloads = await this.sessions.collectDownloads(activeState, { sinceSeq: beforeDiagSeq, waitMs: 3000, maxItems: 5 });
      return { currentUrl: activePage.url(), pageState: activeState };
    });

    const resolvedStatus = finalStatus as StepStatus;
    const stepsExecuted = completedSteps.length + (stoppedAtStep !== undefined && resolvedStatus !== 'budget_exceeded' ? 1 : 0);
    const savedMainModelTurns = Math.max(0, completedSteps.length - 1);
    const estimatedDecisionCostUsd = estimateDecisionCostUsd(
      totalDecisionCalls > 0 ? config.provider : 'none',
      totalDecisionInputTokens
    );

    const draftPayload: RunStepsResult = {
      status: finalStatus,
      completedSteps,
      stoppedAtStep,
      stopReason,
      ...(resumeHint ? { resumeHint } : {}),
      alternatives,
      ...(pageFeedback ? { pageFeedback } : {}),
      ...(diagnostics ? { diagnostics } : {}),
      ...(downloads ? { downloads } : {}),
      ...(collectedDialogs.length > 0 ? { dialogs: collectedDialogs.slice(-8) } : {}),
      ...(openedTab ? { openedTab } : {}),
      metrics: {
        stepsExecuted,
        savedMainModelTurns,
        deterministicSteps,
        decisionCalls: totalDecisionCalls,
        decisionInputTokens: totalDecisionInputTokens,
        rawSnapshotBytes: totalRawSnapshotBytes,
        returnedBytes: 0,
        payloadReductionPct: 0,
        estimatedDecisionCostUsd,
        latencyMs: Date.now() - start,
      },
    };

    const returnedBytes = Buffer.byteLength(JSON.stringify(draftPayload), 'utf-8');
    const savedBytes = Math.max(0, totalRawSnapshotBytes - returnedBytes);
    const deltaTokens = Math.round(savedBytes / 4);
    if (deltaTokens > 0 && typeof this.sessions.recordTabSavedTokens === 'function') {
      void this.sessions.recordTabSavedTokens(pageState, deltaTokens, config);
    }
    draftPayload.metrics.returnedBytes = returnedBytes;
    draftPayload.metrics.payloadReductionPct =
      totalRawSnapshotBytes > 0
        ? Number(((savedBytes / totalRawSnapshotBytes) * 100).toFixed(1))
        : 0;

    if (config.ui.statsEnabled) {
      appendTelemetryEvent(config.metricsPath, {
        ts: new Date().toISOString(),
        tool: 'browser_run_steps',
        domain: extractSafeDomain(currentUrl, config.ui.recordDomain),
        status: finalStatus,
        stepsExecuted,
        savedMainModelTurns,
        deterministicSteps,
        rawSnapshotBytes: totalRawSnapshotBytes,
        returnedBytes,
        provider: totalDecisionCalls > 0 ? config.provider : 'none',
        model: totalDecisionCalls > 0 ? config.model : 'deterministic',
        decisionCalls: totalDecisionCalls,
        decisionInputTokens: totalDecisionInputTokens,
        distilledTokens: totalDistilledTokens,
        estimatedCostUsd: estimatedDecisionCostUsd,
        latencyMs: draftPayload.metrics.latencyMs,
      });
    }

    return draftPayload;
  }

  async readPage(
    config: ResolvedConfig,
    options: {
      pageId?: string;
      mode: 'text' | 'structured' | 'diagnostic' | 'form' | 'table' | 'screenshot';
      scope?: string;
      maxBytes?: number;
      tableIndex?: number;
      rowOffset?: number;
      rowLimit?: number;
      nextPage?: boolean;
      fullPage?: boolean;
      quality?: number;
    }
  ): Promise<{
    pageId: string;
    title: string;
    url: string;
    content: string;
    truncated: boolean;
    scopeMatched?: boolean;
    scopeFallback?: 'full_page' | 'viewport';
    table?: Omit<ExtractedTableData, 'rawBytes'>;
    imageBase64?: string;
    imageMimeType?: 'image/jpeg';
    imageBytes?: number;
    metrics: ExecutionMetrics;
  }> {
    const start = Date.now();
    const maxBytes = Math.max(256, Math.min(options.maxBytes ?? 4000, 16000));
    const resolvedPageId = typeof this.sessions.resolvePageId === 'function'
      ? await this.sessions.resolvePageId(config, options.pageId)
      : options.pageId;

    if (options.mode === 'screenshot') {
      const quality = Math.max(30, Math.min(Math.round(options.quality ?? 75), 95));
      const fullPage = Boolean(options.fullPage);
      const shotPayload = await this.sessions.runExclusive(resolvedPageId, async (page, state) => {
        const title = await page.title().catch(() => '');
        const url = page.url();
        const domBytes = await page
          .evaluate(() => Math.min(document.body?.innerHTML.length ?? 0, 120_000))
          .catch(() => 0);

        let scopeMatched: boolean | undefined;
        let buffer: Buffer | null = null;
        const trimmedScope = (options.scope ?? '').trim();

        const runWithHiddenCapsule = typeof this.sessions.withCapsuleHiddenForScreenshot === 'function'
          ? this.sessions.withCapsuleHiddenForScreenshot.bind(this.sessions)
          : async (_p: typeof page, _s: typeof state, fn: () => Promise<void>) => { await fn(); };
        await runWithHiddenCapsule(page, state, async () => {
          if (trimmedScope) {
            try {
              const loc = page.locator(trimmedScope).first();
              if (await loc.isVisible({ timeout: 500 }).catch(() => false)) {
                buffer = await loc.screenshot({ type: 'jpeg', quality, timeout: 10000 });
                scopeMatched = true;
              }
            } catch {
              // Invalid CSS selector or screenshot failure; try text/container match below
            }

            if (!buffer) {
              const matchedAttr = `sb-shot-${Date.now()}`;
              const found = await page
                .evaluate(
                  ({ needle, marker }) => {
                    const lower = needle.toLowerCase();
                    const els = Array.from(
                      document.querySelectorAll(
                        'canvas, svg, [role="dialog"], main, section, article, table, form, [class*="chart"], [class*="card"], [class*="modal"]'
                      )
                    );
                    for (const el of els) {
                      const rect = el.getBoundingClientRect();
                      if (rect.width < 10 || rect.height < 10) continue;
                      const text = (el.textContent || el.getAttribute('aria-label') || '').toLowerCase();
                      if (text.includes(lower)) {
                        el.setAttribute('data-sb-shot', marker);
                        return true;
                      }
                    }
                    return false;
                  },
                  { needle: trimmedScope, marker: matchedAttr }
                )
                .catch(() => false);

              if (found) {
                try {
                  const loc = page.locator(`[data-sb-shot="${matchedAttr}"]`).first();
                  buffer = await loc.screenshot({ type: 'jpeg', quality, timeout: 10000 });
                  scopeMatched = true;
                } catch {
                  // Fall back to viewport screenshot
                } finally {
                  await page
                    .evaluate((marker) => {
                      document
                        .querySelectorAll(`[data-sb-shot="${marker}"]`)
                        .forEach((el) => el.removeAttribute('data-sb-shot'));
                    }, matchedAttr)
                    .catch(() => {});
                }
              }
            }

            if (!buffer) {
              scopeMatched = false;
            }
          }

          if (!buffer) {
            buffer = await page.screenshot({ type: 'jpeg', quality, fullPage, timeout: 10000 });
          }
        });

        const finalBuffer = buffer!;
        const imageBase64 = finalBuffer.toString('base64');
        const imageBytes = finalBuffer.byteLength;
        const rawSnapshotBytes = Math.max(domBytes, imageBytes);
        return {
          pageId: state.pageId,
          pageState: state,
          title,
          url,
          imageBase64,
          imageBytes,
          scopeMatched,
          rawSnapshotBytes,
        };
      });

      const returnedBytes = shotPayload.imageBytes;
      const savedBytes = Math.max(0, shotPayload.rawSnapshotBytes - returnedBytes);
      const deltaTokens = Math.round(savedBytes / 4);
      if (deltaTokens > 0 && typeof this.sessions.recordTabSavedTokens === 'function') {
        void this.sessions.recordTabSavedTokens(shotPayload.pageState, deltaTokens, config);
      }
      const payloadReductionPct =
        shotPayload.rawSnapshotBytes > 0
          ? Number(((savedBytes / shotPayload.rawSnapshotBytes) * 100).toFixed(1))
          : 0;

      const metrics: ExecutionMetrics = {
        stepsExecuted: 1,
        savedMainModelTurns: 0,
        deterministicSteps: 1,
        decisionCalls: 0,
        decisionInputTokens: 0,
        rawSnapshotBytes: shotPayload.rawSnapshotBytes,
        returnedBytes,
        payloadReductionPct,
        estimatedDecisionCostUsd: 0,
        latencyMs: Date.now() - start,
      };

      if (config.ui.statsEnabled) {
        appendTelemetryEvent(config.metricsPath, {
          ts: new Date().toISOString(),
          tool: 'browser_read',
          domain: extractSafeDomain(shotPayload.url, config.ui.recordDomain),
          status: 'completed',
          stepsExecuted: 1,
          savedMainModelTurns: 0,
          deterministicSteps: 1,
          rawSnapshotBytes: shotPayload.rawSnapshotBytes,
          returnedBytes,
          provider: 'none',
          model: 'deterministic',
          decisionCalls: 0,
          decisionInputTokens: 0,
          distilledTokens: Math.round(returnedBytes / 4),
          estimatedCostUsd: 0,
          latencyMs: metrics.latencyMs,
        });
      }

      return {
        pageId: shotPayload.pageId,
        title: shotPayload.title,
        url: shotPayload.url,
        content: `[JPEG screenshot captured (${shotPayload.imageBytes} bytes, quality=${quality}${shotPayload.scopeMatched ? `, scope="${options.scope}"` : fullPage ? ', fullPage' : ', viewport'})]`,
        truncated: false,
        ...(shotPayload.scopeMatched !== undefined ? { scopeMatched: shotPayload.scopeMatched } : {}),
        ...(shotPayload.scopeMatched === false ? { scopeFallback: 'viewport' as const } : {}),
        imageBase64: shotPayload.imageBase64,
        imageMimeType: 'image/jpeg',
        imageBytes: shotPayload.imageBytes,
        metrics,
      };
    }

    const payload = await this.sessions.runExclusive(resolvedPageId, async (page, state) => {
      const title = await page.title().catch(() => '');
      const url = page.url();
      let rawText = '';
      let rawSnapshotBytes = 0;
      let scopeMatched: boolean | undefined;
      let tableMeta: Omit<ExtractedTableData, 'rawBytes'> | undefined;

      if (options.mode === 'diagnostic') {
        const distilled = await distillPage(page, {
          scopeText: options.scope,
          maxCandidates: Math.min(config.tuning.maxCandidates, 60),
          maxDistillTokens: config.tuning.maxDistillTokens,
          observationVersion: state.observationVersion,
        });
        const diagParts: string[] = [distilled.stateText];
        const diag = this.sessions.collectDiagnostics(state, { maxItems: 10 });
        if (diag?.failedRequests && diag.failedRequests.length > 0) {
          diagParts.push('\n=== FAILED NETWORK REQUESTS ===\n' + diag.failedRequests.map((r) => `- ${r}`).join('\n'));
        }
        if (diag?.consoleErrors && diag.consoleErrors.length > 0) {
          diagParts.push('\n=== CONSOLE ERRORS ===\n' + diag.consoleErrors.map((e) => `- ${e}`).join('\n'));
        }
        const recentDownloads = await this.sessions.collectDownloads(state, { waitMs: 500, maxItems: 5 });
        if (recentDownloads && recentDownloads.length > 0) {
          diagParts.push(
            '\n=== RECENT DOWNLOADS ===\n' +
              recentDownloads
                .map((d) => `- ${d.filename} (${d.status}${d.savedPath ? `, ${d.savedPath}` : ''}${d.bytes !== undefined ? `, ${d.bytes} B` : ''})`)
                .join('\n')
          );
        }
        rawText = diagParts.join('\n');
        rawSnapshotBytes = distilled.rawSnapshotBytes;
      } else if (options.mode === 'form') {
        const extracted = (await page.evaluate(
          `(${BROWSER_FORM_READ_SCRIPT})(${JSON.stringify(options.scope ?? '')})`
        )) as { text: string; rawBytes: number; scopeMatched?: boolean };
        rawText = extracted.text;
        rawSnapshotBytes = extracted.rawBytes;
        if (options.scope) scopeMatched = Boolean(extracted.scopeMatched);
      } else if (options.mode === 'table') {
        const extracted = await extractStructuredTable(page, {
          scope: options.scope,
          tableIndex: options.tableIndex,
          rowOffset: options.rowOffset,
          rowLimit: options.rowLimit,
          nextPage: options.nextPage,
        });
        rawText = formatCompactTableMarkdown(extracted);
        rawSnapshotBytes = extracted.rawBytes;
        if (options.scope) scopeMatched = Boolean(extracted.scopeMatched);
        const { rawBytes: _ignoredRawBytes, ...restTable } = extracted;
        tableMeta = restTable;
      } else {
        const extracted = await page.evaluate((scopeText?: string) => {
          const fullText = (document.body?.innerText || '').trim();
          const fullBytes = Math.max(fullText.length * 2, Math.min(document.body?.innerHTML.length ?? 0, 120_000));
          const trimmed = (scopeText ?? '').trim();
          if (!trimmed) {
            return { text: fullText, rawBytes: fullBytes, scopeMatched: undefined as boolean | undefined };
          }
          try {
            const bySelector = document.querySelector(trimmed);
            if (bySelector) {
              const selText = ((bySelector as HTMLElement).innerText || bySelector.textContent || '').trim();
              return { text: selText, rawBytes: fullBytes, scopeMatched: true };
            }
          } catch {
            // Not a valid CSS selector; fall back to text matching
          }
          const lower = trimmed.toLowerCase();
          const sections = Array.from(
            document.querySelectorAll('main, section, article, [role="dialog"], table, form, [class*="card"], [class*="modal"], [class*="drawer"]')
          );
          const matched = sections.find((el) => (el.textContent || '').toLowerCase().includes(lower));
          if (matched) {
            return {
              text: ((matched as HTMLElement).innerText || matched.textContent || '').trim(),
              rawBytes: fullBytes,
              scopeMatched: true,
            };
          }
          return {
            text: fullText,
            rawBytes: fullBytes,
            scopeMatched: false,
          };
        }, options.scope);
        rawText = extracted.text;
        rawSnapshotBytes = extracted.rawBytes;
        if (options.scope) scopeMatched = Boolean(extracted.scopeMatched);
      }

      const buf = Buffer.from(rawText, 'utf-8');
      const truncated = buf.byteLength > maxBytes;
      const content = truncated ? buf.subarray(0, maxBytes).toString('utf-8') : rawText;

      return {
        pageId: state.pageId,
        pageState: state,
        title,
        url,
        content,
        truncated,
        ...(scopeMatched !== undefined ? { scopeMatched } : {}),
        ...(scopeMatched === false ? { scopeFallback: 'full_page' as const } : {}),
        ...(tableMeta ? { table: tableMeta } : {}),
        rawSnapshotBytes,
      };
    });

    const returnedBytes = Buffer.byteLength(payload.content, 'utf-8');
    const savedBytes = Math.max(0, payload.rawSnapshotBytes - returnedBytes);
    const deltaTokens = Math.round(savedBytes / 4);
    if (deltaTokens > 0 && typeof this.sessions.recordTabSavedTokens === 'function') {
      void this.sessions.recordTabSavedTokens(payload.pageState, deltaTokens, config);
    }
    const payloadReductionPct =
      payload.rawSnapshotBytes > 0
        ? Number(((savedBytes / payload.rawSnapshotBytes) * 100).toFixed(1))
        : 0;

    const metrics: ExecutionMetrics = {
      stepsExecuted: 1,
      savedMainModelTurns: 0,
      deterministicSteps: 1,
      decisionCalls: 0,
      decisionInputTokens: 0,
      rawSnapshotBytes: payload.rawSnapshotBytes,
      returnedBytes,
      payloadReductionPct,
      estimatedDecisionCostUsd: 0,
      latencyMs: Date.now() - start,
    };

    if (config.ui.statsEnabled) {
      appendTelemetryEvent(config.metricsPath, {
        ts: new Date().toISOString(),
        tool: 'browser_read',
        domain: extractSafeDomain(payload.url, config.ui.recordDomain),
        status: 'completed',
        stepsExecuted: 1,
        savedMainModelTurns: 0,
        deterministicSteps: 1,
        rawSnapshotBytes: payload.rawSnapshotBytes,
        returnedBytes,
        provider: 'none',
        model: 'deterministic',
        decisionCalls: 0,
        decisionInputTokens: 0,
        distilledTokens: Math.round(returnedBytes / 4),
        estimatedCostUsd: 0,
        latencyMs: metrics.latencyMs,
      });
    }

    return {
      pageId: payload.pageId,
      title: payload.title,
      url: payload.url,
      content: payload.content,
      truncated: payload.truncated,
      ...(payload.scopeMatched !== undefined ? { scopeMatched: payload.scopeMatched } : {}),
      ...(payload.scopeFallback ? { scopeFallback: payload.scopeFallback } : {}),
      ...(payload.table ? { table: payload.table } : {}),
      metrics,
    };
  }

  private async runStepOnPage(
    config: ResolvedConfig,
    page: Page,
    observationVersion: number,
    step: BrowserStepInput
  ): Promise<SingleStepResult> {
    const start = Date.now();

    // 0. Page-level wait without element target (zero decision tokens)
    if (
      step.action === 'wait' &&
      !step.selector &&
      step.waitFor !== 'enabled'
    ) {
      try {
        const evidence = await performPlaywrightAction(page, null, step, config.tuning.actionTimeoutMs);
        const verification = await checkExpectation(page, step.expect, config.tuning.actionTimeoutMs, evidence);
        return {
          status: verification.status === 'failed' ? 'verification_failed' : 'completed',
          action: step.action,
          deterministic: true,
          verification,
          reason: verification.status === 'failed' ? verification.evidence : undefined,
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes: 0,
          latencyMs: Date.now() - start,
        };
      } catch (error) {
        return {
          status: 'action_failed',
          action: step.action,
          deterministic: true,
          verification: { status: 'failed', evidence: 'Wait timed out' },
          reason: error instanceof Error ? error.message : String(error),
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes: 0,
          latencyMs: Date.now() - start,
        };
      }
    }

    // 1. Direct selector fast-path (zero decision tokens, works without API key)
    if (step.selector) {
      const rawSnapshotBytes = await page
        .evaluate(() => Math.min(document.body?.innerHTML.length ?? 0, 120_000))
        .catch(() => 0);
      const locator = page.locator(step.selector).first();
      if (step.dryRun) {
        const visible = step.action === 'upload'
          ? (await locator.count().catch(() => 0)) > 0
          : await locator.isVisible({ timeout: 500 }).catch(() => false);
        return {
          status: visible ? 'completed' : 'no_match',
          action: step.action,
          dryRun: true,
          deterministic: true,
          target: visible ? { role: 'selector', name: step.selector, selector: step.selector } : undefined,
          verification: { status: 'skipped', evidence: 'dryRun enabled' },
          reason: visible ? undefined : `Selector "${step.selector}" not visible`,
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      }

      const preflightErr = await preflightLocatorCheck(locator, step, Math.min(config.tuning.actionTimeoutMs, 1500));
      if (preflightErr) {
        return {
          status: 'action_failed',
          action: step.action,
          deterministic: true,
          target: { role: 'selector', name: step.selector, selector: step.selector },
          verification: { status: 'skipped', evidence: 'Fast-failed in preflight check' },
          reason: preflightErr,
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      }

      try {
        const actionEvidence = await performPlaywrightAction(page, locator, step, config.tuning.actionTimeoutMs);
        if (step.action !== 'wait') {
          await settleAfterAction(page);
        }
        const verification = await checkExpectation(page, step.expect, config.tuning.actionTimeoutMs, actionEvidence);
        return {
          status: verification.status === 'failed' ? 'verification_failed' : 'completed',
          action: step.action,
          deterministic: true,
          target: { role: 'selector', name: step.selector, selector: step.selector },
          verification,
          reason: verification.status === 'failed' ? verification.evidence : undefined,
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      } catch (error) {
        return {
          status: 'action_failed',
          action: step.action,
          deterministic: true,
          target: { role: 'selector', name: step.selector, selector: step.selector },
          verification: { status: 'skipped', evidence: 'Action failed before verification' },
          reason: summarizePlaywrightError(error),
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      }
    }

    // 2. Keyboard/scroll without target
    if ((step.action === 'scroll' || step.action === 'press') && !step.intent) {
      try {
        await performPlaywrightAction(page, null, step, config.tuning.actionTimeoutMs);
        await settleAfterAction(page);
        const verification = await checkExpectation(page, step.expect, config.tuning.actionTimeoutMs);
        return {
          status: verification.status === 'failed' ? 'verification_failed' : 'completed',
          action: step.action,
          deterministic: true,
          verification,
          reason: verification.status === 'failed' ? verification.evidence : undefined,
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes: 0,
          latencyMs: Date.now() - start,
        };
      } catch (error) {
        return {
          status: 'action_failed',
          action: step.action,
          deterministic: true,
          verification: { status: 'skipped', evidence: 'Action failed' },
          reason: error instanceof Error ? error.message : String(error),
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes: 0,
          latencyMs: Date.now() - start,
        };
      }
    }

    // 2.5 Deterministic zero-AI auth / CAPTCHA / 2FA gate early-stop (AB-044)
    const gate = await probeInteractiveGate(page, {
      action: step.action,
      intent: step.intent,
      selector: step.selector,
    });
    if (gate) {
      return {
        status: gate.status,
        action: step.action,
        deterministic: true,
        verification: { status: 'skipped', evidence: gate.reason },
        reason: gate.reason,
        resumeHint: gate.resumeHint,
        decisionCalls: 0,
        decisionInputTokens: 0,
        rawSnapshotBytes: 0,
        latencyMs: Date.now() - start,
      };
    }

    // 3. Distill DOM candidates within 1,500~3,500 tokens budget
    let distilled: Awaited<ReturnType<typeof distillPage>>;
    const distillOpts = {
      intent: step.intent,
      action: step.action,
      scopeText: step.scope,
      maxCandidates: config.tuning.maxCandidates,
      maxDistillTokens: config.tuning.maxDistillTokens,
      observationVersion,
    };
    try {
      distilled = await distillPage(page, distillOpts);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (/Execution context was destroyed|Cannot find context|Target closed|most likely because of a navigation/i.test(msg)) {
        await page.waitForLoadState('domcontentloaded', { timeout: 1500 }).catch(() => {});
        try {
          distilled = await distillPage(page, distillOpts);
        } catch (retryErr) {
          return {
            status: 'stale_target',
            action: step.action,
            deterministic: false,
            verification: { status: 'skipped', evidence: 'Page navigated during distillation' },
            reason: retryErr instanceof Error ? retryErr.message : String(retryErr),
            decisionCalls: 0,
            decisionInputTokens: 0,
            rawSnapshotBytes: 0,
            latencyMs: Date.now() - start,
          };
        }
      } else {
        return {
          status: 'action_failed',
          action: step.action,
          deterministic: false,
          verification: { status: 'skipped', evidence: 'Page distillation failed' },
          reason: msg,
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes: 0,
          latencyMs: Date.now() - start,
        };
      }
    }

    if (distilled.candidates.length === 0) {
      return {
        status: 'no_match',
        action: step.action,
        deterministic: true,
        verification: { status: 'skipped', evidence: 'No interactive candidates found' },
        reason: 'No visible interactive elements found on current page.',
        decisionCalls: 0,
        decisionInputTokens: 0,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    }

    // 4. Deterministic exact-match fast-path
    let chosenCandidate = findUniqueDeterministicMatch(distilled.candidates, step.intent, step.action);
    let deterministic = Boolean(chosenCandidate);
    let decisionCalls = 0;
    let decisionInputTokens = 0;
    const distilledTokens = distilled.estimatedTokens;

    // 5. Semantic decision model path (or 2-layer Zero-Key graceful degradation)
    if (!chosenCandidate && !config.decisionEnabled) {
      const topCandidates = distilled.candidates.slice(0, 8);
      const alternatives: StepAlternative[] = topCandidates.map((c) => ({
        id: c.id,
        role: c.role,
        name: c.name,
        ...(c.contextAnchor ? { contextAnchor: c.contextAnchor } : {}),
        probability: 0,
      }));
      if (alternatives.length === 0) {
        return {
          status: 'no_match',
          action: step.action,
          deterministic: false,
          verification: { status: 'skipped', evidence: 'Decision AI disabled and no compatible candidates found' },
          reason: `Layer-3 Decision AI is disabled (2-layer mode) and no candidate matched intent "${step.intent ?? ''}".`,
          decisionCalls: 0,
          decisionInputTokens: 0,
          distilledTokens,
          rawSnapshotBytes: distilled.rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      }
      return {
        status: 'ambiguous',
        action: step.action,
        deterministic: false,
        verification: { status: 'skipped', evidence: 'Decision AI disabled; returning distilled candidates to main agent' },
        reason: `Layer-3 Decision AI is disabled (2-layer mode) and no unique deterministic match was found for "${step.intent ?? ''}". Retry with selector: '[data-sb-id="<id>"]' from alternatives or provide an exact element label / narrower scope.`,
        alternatives,
        decisionCalls: 0,
        decisionInputTokens: 0,
        distilledTokens,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    }

    if (!chosenCandidate) {
      let provider: DecisionProvider;
      try {
        provider = this.providerFactory(config);
      } catch (error) {
        const status =
          error instanceof DecisionError ? mapDecisionErrorStatus(error) : 'provider_not_configured';
        return {
          status,
          action: step.action,
          deterministic: false,
          verification: { status: 'skipped', evidence: 'Decision provider unavailable' },
          reason: error instanceof Error ? error.message : String(error),
          decisionCalls: 0,
          decisionInputTokens: 0,
          rawSnapshotBytes: distilled.rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      }

      try {
        const options = [
          ...distilled.candidates.map((c) => ({
            id: c.id,
            description: `${c.role} "${c.name.slice(0, 32)}"`,
          })),
          { id: NONE_OPTION_ID, description: 'None matches' },
        ];
        const question = `Pick the element ID from state to ${step.action}: "${step.intent ?? ''}"${step.scope ? ` (scope: "${step.scope}")` : ''}. Pick ${NONE_OPTION_ID} if none matches.`;
        const choice = await provider.choose({
          stateText: distilled.stateText,
          question,
          options,
          timeoutMs: config.tuning.decisionTimeoutMs,
        });
        decisionCalls = 1;
        decisionInputTokens = choice.inputTokens;

        const candidateMap = new Map(distilled.candidates.map((c) => [c.id, c]));
        const alternatives: StepAlternative[] = [];
        for (const alt of choice.topAlternatives) {
          const c = candidateMap.get(alt.id);
          if (!c) continue;
          alternatives.push({
            id: c.id,
            role: c.role,
            name: c.name,
            ...(c.contextAnchor ? { contextAnchor: c.contextAnchor } : {}),
            probability: alt.probability,
          });
        }

        if (choice.selectedId === NONE_OPTION_ID) {
          const modalHint =
            distilled.scope === 'modal' && distilled.pageBodyCandidateCount > 0
              ? ` (search was restricted to an active modal with ${distilled.modalCandidateCount} candidates, while the main page body has ${distilled.pageBodyCandidateCount} controls)`
              : '';
          const truncationHint = distilled.truncated
            ? ` (candidates were truncated to ${distilled.candidates.length} of ${distilled.totalCollected}; try a narrower scope, scrolling, or a CSS selector)`
            : '';
          return {
            status: 'no_match',
            action: step.action,
            deterministic: false,
            verification: { status: 'skipped', evidence: 'Model selected NONE_OF_THE_ABOVE' },
            reason: `No candidate matched intent "${step.intent ?? ''}"${modalHint}${truncationHint}`,
            alternatives,
            decisionCalls,
            decisionInputTokens,
            rawSnapshotBytes: distilled.rawSnapshotBytes,
            latencyMs: Date.now() - start,
          };
        }

        if (
          choice.confidence < config.tuning.minConfidence ||
          choice.margin < config.tuning.minMargin
        ) {
          return {
            status: 'ambiguous',
            action: step.action,
            deterministic: false,
            verification: { status: 'skipped', evidence: 'Stopped due to low confidence or tight margin' },
            reason: `Ambiguous target (confidence=${choice.confidence.toFixed(2)}, margin=${choice.margin.toFixed(2)})`,
            alternatives,
            decisionCalls,
            decisionInputTokens,
            rawSnapshotBytes: distilled.rawSnapshotBytes,
            latencyMs: Date.now() - start,
          };
        }

        chosenCandidate = candidateMap.get(choice.selectedId);
        if (!chosenCandidate) {
          return {
            status: 'no_match',
            action: step.action,
            deterministic: false,
            verification: { status: 'skipped', evidence: 'Selected ID not in candidate map' },
            reason: `Decision model returned unknown candidate ID: ${choice.selectedId}`,
            alternatives,
            decisionCalls,
            decisionInputTokens,
            rawSnapshotBytes: distilled.rawSnapshotBytes,
            latencyMs: Date.now() - start,
          };
        }
      } catch (error) {
        const status =
          error instanceof DecisionError ? mapDecisionErrorStatus(error) : 'provider_unavailable';
        return {
          status,
          action: step.action,
          deterministic: false,
          verification: { status: 'skipped', evidence: 'Decision call failed' },
          reason: error instanceof Error ? error.message : String(error),
          decisionCalls,
          decisionInputTokens,
          rawSnapshotBytes: distilled.rawSnapshotBytes,
          latencyMs: Date.now() - start,
        };
      }
    }

    const targetSummary = {
      id: chosenCandidate.id,
      role: chosenCandidate.role,
      name: chosenCandidate.name,
      contextAnchor: chosenCandidate.contextAnchor || undefined,
    };

    if (step.dryRun) {
      return {
        status: 'completed',
        action: step.action,
        dryRun: true,
        deterministic,
        target: targetSummary,
        verification: { status: 'skipped', evidence: 'dryRun enabled' },
        decisionCalls,
        decisionInputTokens,
        distilledTokens,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    }

    // 6. Re-verify target freshness right before acting
    const frame = resolveFrame(page, chosenCandidate.frameIndex);
    if (!frame) {
      return {
        status: 'stale_target',
        action: step.action,
        deterministic,
        target: targetSummary,
        verification: { status: 'skipped', evidence: 'Target frame detached' },
        reason: `Frame ${chosenCandidate.frameIndex} is no longer attached`,
        decisionCalls,
        decisionInputTokens,
        distilledTokens,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    }

    const allowHiddenOrDisabled =
      (step.action === 'upload' && chosenCandidate.inputType === 'file') ||
      (step.action === 'wait' && step.waitFor === 'enabled');
    const freshness = await verifyTargetFreshness(frame, chosenCandidate, allowHiddenOrDisabled);
    if (!freshness.ok) {
      return {
        status: 'stale_target',
        action: step.action,
        deterministic,
        target: targetSummary,
        verification: { status: 'skipped', evidence: 'Target failed freshness check' },
        reason: freshness.reason,
        decisionCalls,
        decisionInputTokens,
        distilledTokens,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    }

    // 7. Execute Playwright action and verify expectation
    try {
      const actionEvidence = await performPlaywrightAction(
        page,
        freshness.locator,
        step,
        config.tuning.actionTimeoutMs
      );
      if (step.action !== 'wait') {
        await settleAfterAction(page);
      }
      const verification = await checkExpectation(
        page,
        step.expect,
        config.tuning.actionTimeoutMs,
        actionEvidence
      );
      return {
        status: verification.status === 'failed' ? 'verification_failed' : 'completed',
        action: step.action,
        deterministic,
        target: targetSummary,
        verification,
        reason: verification.status === 'failed' ? verification.evidence : undefined,
        decisionCalls,
        decisionInputTokens,
        distilledTokens,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    } catch (error) {
      return {
        status: 'action_failed',
        action: step.action,
        deterministic,
        target: targetSummary,
        verification: { status: 'skipped', evidence: 'Playwright execution threw error' },
        reason: summarizePlaywrightError(error),
        decisionCalls,
        decisionInputTokens,
        distilledTokens,
        rawSnapshotBytes: distilled.rawSnapshotBytes,
        latencyMs: Date.now() - start,
      };
    }
  }
}
