import type { Page } from 'playwright-core';
import type { ExtensionBridgeClient } from './extension-bridge.js';

interface CdpEvalResponse {
  result?: {
    type?: string;
    value?: unknown;
    description?: string;
  };
  exceptionDetails?: {
    text?: string;
    exception?: {
      description?: string;
      value?: unknown;
    };
  };
}

type LocatorQuery =
  | { kind: 'css'; selector: string; parent?: LocatorQuery }
  | { kind: 'text'; text: string; exact: boolean; parent?: LocatorQuery };

// Pure browser-side helper to resolve a LocatorQuery chain to an Element (or all matching elements)
const RESOLVE_ELEMENT_HELPER = `
function collectDeepRoots(startRoot) {
  var roots = [];
  var seen = new Set();
  function walk(r, depth) {
    if (!r || seen.has(r) || depth > 8 || roots.length >= 64) return;
    seen.add(r);
    roots.push(r);
    var nodes = [];
    try { nodes = r.querySelectorAll('*'); } catch (e) { return; }
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.getAttribute && n.getAttribute('data-airbrowse-overlay') === '1') continue;
      if (n.shadowRoot) walk(n.shadowRoot, depth + 1);
      if (n.tagName && n.tagName.toLowerCase() === 'iframe') {
        try {
          if (n.contentDocument && n.contentDocument.documentElement) {
            walk(n.contentDocument, depth + 1);
          }
        } catch (e) {}
      }
    }
  }
  walk(startRoot, 0);
  return roots;
}
function resolveQuery(q, all) {
  var root = document;
  if (q.parent) {
    var parentEl = resolveQuery(q.parent, false);
    if (!parentEl) return all ? [] : null;
    root = parentEl;
  }
  if (q.kind === 'css') {
    if (!all) {
      var direct = null;
      try { direct = root.querySelector(q.selector); } catch (e) {}
      if (direct) return direct;
      var rootsSingle = collectDeepRoots(root);
      for (var rs = 1; rs < rootsSingle.length; rs++) {
        try {
          var found = rootsSingle[rs].querySelector(q.selector);
          if (found) return found;
        } catch (e) {}
      }
      return null;
    }
    var out = [];
    var seenEl = new Set();
    var rootsAll = collectDeepRoots(root);
    for (var ra = 0; ra < rootsAll.length; ra++) {
      try {
        var list = rootsAll[ra].querySelectorAll(q.selector);
        for (var j = 0; j < list.length; j++) {
          if (!seenEl.has(list[j])) {
            seenEl.add(list[j]);
            out.push(list[j]);
          }
        }
      } catch (e) {}
    }
    return out;
  }
  var needle = q.exact ? q.text : q.text.toLowerCase();
  var textRoots = collectDeepRoots(root);
  var matches = [];
  for (var tr = 0; tr < textRoots.length; tr++) {
    var curRoot = textRoots[tr];
    var scope = curRoot === document ? (document.body || document.documentElement) : (curRoot.body || curRoot);
    if (!scope) continue;
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT);
    var node = walker.currentNode;
    while (node) {
      var txt = (node.innerText || node.textContent || '').trim();
      var ok = q.exact ? txt === needle : txt.toLowerCase().indexOf(needle) !== -1;
      if (ok) {
        var childMatches = false;
        for (var i = 0; i < node.children.length; i++) {
          var cTxt = (node.children[i].innerText || node.children[i].textContent || '').trim();
          if (q.exact ? cTxt === needle : cTxt.toLowerCase().indexOf(needle) !== -1) {
            childMatches = true;
            break;
          }
        }
        if (!childMatches) {
          if (!all) return node;
          matches.push(node);
        }
      }
      node = walker.nextNode();
    }
  }
  return all ? matches : null;
}
function isElVisible(el) {
  if (!el || !el.isConnected) return false;
  var win = (el.ownerDocument && el.ownerDocument.defaultView) ? el.ownerDocument.defaultView : window;
  var style = win.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
  var rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}
`;

interface KeyDef {
  key: string;
  code: string;
  keyCode: number;
  text?: string;
}

const SPECIAL_KEYS: Record<string, KeyDef> = {
  Enter: { key: 'Enter', code: 'Enter', keyCode: 13, text: '\r' },
  Tab: { key: 'Tab', code: 'Tab', keyCode: 9 },
  Backspace: { key: 'Backspace', code: 'Backspace', keyCode: 8 },
  Delete: { key: 'Delete', code: 'Delete', keyCode: 46 },
  Escape: { key: 'Escape', code: 'Escape', keyCode: 27 },
  Space: { key: ' ', code: 'Space', keyCode: 32, text: ' ' },
  ' ': { key: ' ', code: 'Space', keyCode: 32, text: ' ' },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  Home: { key: 'Home', code: 'Home', keyCode: 36 },
  End: { key: 'End', code: 'End', keyCode: 35 },
  PageUp: { key: 'PageUp', code: 'PageUp', keyCode: 33 },
  PageDown: { key: 'PageDown', code: 'PageDown', keyCode: 34 },
};

function parseKeySpec(rawKey: string): { modifiers: number; def: KeyDef } {
  const parts = rawKey.split('+').map((p) => p.trim()).filter(Boolean);
  let modifiers = 0;
  let mainKey = parts[parts.length - 1] ?? rawKey;

  for (let i = 0; i < parts.length - 1; i += 1) {
    const mod = parts[i].toLowerCase();
    if (mod === 'alt' || mod === 'option') modifiers |= 1;
    else if (mod === 'control' || mod === 'ctrl') modifiers |= 2;
    else if (mod === 'meta' || mod === 'cmd' || mod === 'command') modifiers |= 4;
    else if (mod === 'shift') modifiers |= 8;
  }

  if (SPECIAL_KEYS[mainKey]) {
    return { modifiers, def: SPECIAL_KEYS[mainKey] };
  }
  if (mainKey.length === 1) {
    const upper = mainKey.toUpperCase();
    const isLetter = upper >= 'A' && upper <= 'Z';
    const isDigit = upper >= '0' && upper <= '9';
    return {
      modifiers,
      def: {
        key: mainKey,
        code: isLetter ? `Key${upper}` : isDigit ? `Digit${upper}` : mainKey,
        keyCode: upper.charCodeAt(0),
        text: modifiers === 0 || modifiers === 8 ? mainKey : undefined,
      },
    };
  }
  return {
    modifiers,
    def: { key: mainKey, code: mainKey, keyCode: 0 },
  };
}

class ExtensionLocator {
  constructor(
    private readonly page: ExtensionPage,
    private readonly query: LocatorQuery
  ) {}

  first(): ExtensionLocator {
    return this;
  }

  locator(subSelector: string): ExtensionLocator {
    return new ExtensionLocator(this.page, {
      kind: 'css',
      selector: subSelector,
      parent: this.query,
    });
  }

  async count(): Promise<number> {
    return this.page.evalExpression<number>(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} return resolveQuery(${JSON.stringify(this.query)}, true).length; })()`
    );
  }

  async isVisible(_opts?: { timeout?: number }): Promise<boolean> {
    const val = await this.page.evalExpression<boolean>(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); return isElVisible(el); })()`
    );
    return Boolean(val);
  }

  async isDisabled(_opts?: { timeout?: number }): Promise<boolean> {
    const val = await this.page.evalExpression<boolean>(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); if (!el) return false; return Boolean(el.disabled) || el.getAttribute('aria-disabled') === 'true'; })()`
    );
    return Boolean(val);
  }

  async evaluate<R, Arg = unknown>(fn: (el: Element, arg?: Arg) => R, arg?: Arg): Promise<R> {
    const fnSrc = typeof fn === 'function' ? fn.toString() : String(fn);
    const argExpr = arg === undefined ? 'undefined' : JSON.stringify(arg);
    return this.page.evalExpression<R>(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); if (!el) throw new Error('Element not found for evaluate'); return (${fnSrc})(el, ${argExpr}); })()`
    );
  }

  async scrollIntoViewIfNeeded(_opts?: { timeout?: number }): Promise<void> {
    await this.page.evalExpression(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); if (!el) throw new Error('Element not found'); el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); })()`
    );
  }

  async click(opts?: { timeout?: number }): Promise<void> {
    // Dispatch DOM pointer/mouse/click events via Runtime.evaluate instead of CDP
    // Input.dispatchMouseEvent, which triggers Chromium FocusOwningWebContents on macOS
    // and steals OS foreground focus from the user's active application.
    const timeout = opts?.timeout ?? 10000;
    const clicked = await this.page.evalExpression<boolean>(
      `(function(){
        ${RESOLVE_ELEMENT_HELPER}
        var el = resolveQuery(${JSON.stringify(this.query)}, false);
        if (!el) return false;
        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        var rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var win = (el.ownerDocument && el.ownerDocument.defaultView) ? el.ownerDocument.defaultView : window;
        var common = { bubbles: true, cancelable: true, composed: true, view: win, clientX: cx, clientY: cy, screenX: cx, screenY: cy, button: 0 };
        function firePointer(type, buttons) {
          if (typeof win.PointerEvent !== 'function') return;
          try {
            var opts = {};
            for (var k in common) opts[k] = common[k];
            opts.buttons = buttons;
            opts.pointerId = 1;
            opts.pointerType = 'mouse';
            opts.isPrimary = true;
            el.dispatchEvent(new win.PointerEvent(type, opts));
          } catch (e) {}
        }
        function fireMouse(type, buttons, detail) {
          try {
            var opts = {};
            for (var k in common) opts[k] = common[k];
            opts.buttons = buttons;
            opts.detail = detail;
            el.dispatchEvent(new win.MouseEvent(type, opts));
          } catch (e) {}
        }
        firePointer('pointerover', 0);
        fireMouse('mouseover', 0, 0);
        firePointer('pointermove', 0);
        fireMouse('mousemove', 0, 0);
        firePointer('pointerdown', 1);
        fireMouse('mousedown', 1, 1);
        firePointer('pointerup', 0);
        fireMouse('mouseup', 0, 1);
        if (typeof el.click === 'function') {
          el.click();
        } else {
          fireMouse('click', 0, 1);
        }
        return true;
      })()`,
      timeout
    );
    if (!clicked) {
      throw new Error('Element is not visible or detached from DOM');
    }
    await this.page.refreshUrl().catch(() => {});
  }

  async fill(value: string, _opts?: { timeout?: number }): Promise<void> {
    const ok = await this.page.evalExpression<boolean>(
      `(function(val){
        ${RESOLVE_ELEMENT_HELPER}
        var el = resolveQuery(${JSON.stringify(this.query)}, false);
        if (!el) return false;
        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        try {
          if (document.activeElement !== el && typeof el.focus === 'function') {
            el.focus({ preventScroll: true });
          }
        } catch (e) {
          try { if (typeof el.focus === 'function') el.focus(); } catch (e2) {}
        }
        var tag = el.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea') {
          var proto = tag === 'textarea' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
          var desc = Object.getOwnPropertyDescriptor(proto, 'value');
          if (desc && desc.set) {
            desc.set.call(el, val);
          } else {
            el.value = val;
          }
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return true;
        }
        if (el.isContentEditable) {
          el.textContent = val;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        }
        return false;
      })(${JSON.stringify(value)})`
    );
    if (!ok) {
      throw new Error('Target element cannot be filled');
    }
  }

  async selectOption(value: string, _opts?: { timeout?: number }): Promise<void> {
    const ok = await this.page.evalExpression<boolean>(
      `(function(targetVal){
        ${RESOLVE_ELEMENT_HELPER}
        var el = resolveQuery(${JSON.stringify(this.query)}, false);
        if (!el || el.tagName.toLowerCase() !== 'select') return false;
        var matched = -1;
        for (var i = 0; i < el.options.length; i++) {
          var opt = el.options[i];
          if (opt.value === targetVal || (opt.textContent || '').trim() === targetVal) {
            matched = i;
            break;
          }
        }
        if (matched < 0) return false;
        el.selectedIndex = matched;
        el.value = el.options[matched].value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      })(${JSON.stringify(value)})`
    );
    if (!ok) {
      throw new Error(`Option "${value}" not found in select element`);
    }
  }

  async check(opts?: { timeout?: number }): Promise<void> {
    const checked = await this.page.evalExpression<boolean>(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); if (!el) throw new Error('Element not found'); return Boolean(el.checked) || el.getAttribute('aria-checked') === 'true'; })()`
    );
    if (!checked) {
      await this.click(opts);
    }
  }

  async uncheck(opts?: { timeout?: number }): Promise<void> {
    const checked = await this.page.evalExpression<boolean>(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); if (!el) throw new Error('Element not found'); return Boolean(el.checked) || el.getAttribute('aria-checked') === 'true'; })()`
    );
    if (checked) {
      await this.click(opts);
    }
  }

  async press(key: string, _opts?: { timeout?: number }): Promise<void> {
    await this.page.evalExpression(
      `(function(){ ${RESOLVE_ELEMENT_HELPER} var el = resolveQuery(${JSON.stringify(this.query)}, false); if (el && document.activeElement !== el && typeof el.focus === 'function') { try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} } } })()`
    );
    await this.page.keyboard.press(key);
  }

  async setInputFiles(files: string | string[], opts?: { timeout?: number }): Promise<void> {
    const fileList = Array.isArray(files) ? files : [files];
    const marker = `sb-up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const marked = await this.page.evalExpression<boolean>(
      `(function(m){
        ${RESOLVE_ELEMENT_HELPER}
        var el = resolveQuery(${JSON.stringify(this.query)}, false);
        if (!el) return false;
        el.setAttribute('data-sb-upload', m);
        return true;
      })(${JSON.stringify(marker)})`
    );
    if (!marked) {
      throw new Error('File input element not found');
    }
    try {
      const timeout = opts?.timeout ?? 10000;
      const doc = await this.page.cdp<{ root?: { nodeId?: number } }>('DOM.getDocument', { depth: -1 }, timeout);
      const rootNodeId = doc?.root?.nodeId;
      if (!rootNodeId) throw new Error('Failed to get DOM document for file upload');
      const found = await this.page.cdp<{ nodeId?: number }>(
        'DOM.querySelector',
        { nodeId: rootNodeId, selector: `[data-sb-upload="${marker}"]` },
        timeout
      );
      if (!found?.nodeId) throw new Error('Failed to locate file input node via CDP');
      await this.page.cdp(
        'DOM.setFileInputFiles',
        { nodeId: found.nodeId, files: fileList },
        timeout
      );
    } finally {
      await this.page
        .evalExpression(
          `(function(m){ var el = document.querySelector('[data-sb-upload="' + m + '"]'); if (el) el.removeAttribute('data-sb-upload'); })(${JSON.stringify(marker)})`
        )
        .catch(() => {});
    }
  }

  async waitFor(opts?: { state?: 'visible' | 'hidden'; timeout?: number }): Promise<void> {
    const state = opts?.state ?? 'visible';
    const timeout = opts?.timeout ?? 5000;
    const deadline = Date.now() + timeout;
    while (true) {
      const vis = await this.isVisible().catch(() => false);
      if ((state === 'visible' && vis) || (state === 'hidden' && !vis)) {
        return;
      }
      if (Date.now() >= deadline) {
        throw new Error(`Timed out after ${timeout}ms waiting for element to be ${state}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
  }

  async screenshot(opts?: { type?: 'jpeg' | 'png'; quality?: number; timeout?: number }): Promise<Buffer> {
    const box = await this.page.evalExpression<{
      x: number;
      y: number;
      width: number;
      height: number;
    } | null>(
      `(function(){
        ${RESOLVE_ELEMENT_HELPER}
        var el = resolveQuery(${JSON.stringify(this.query)}, false);
        if (!el || !isElVisible(el)) return null;
        el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        var r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return null;
        return { x: r.left + window.scrollX, y: r.top + window.scrollY, width: r.width, height: r.height };
      })()`
    );
    if (!box) {
      throw new Error('Element is not visible for screenshot');
    }
    const res = await this.page.cdp<{ data?: string }>(
      'Page.captureScreenshot',
      {
        format: opts?.type === 'png' ? 'png' : 'jpeg',
        ...(opts?.type !== 'png' ? { quality: opts?.quality ?? 75 } : {}),
        clip: { x: box.x, y: box.y, width: box.width, height: box.height, scale: 1 },
      },
      opts?.timeout ?? 10000
    );
    if (!res?.data) throw new Error('Empty screenshot response from companion extension');
    return Buffer.from(res.data, 'base64');
  }
}

class ExtensionFrame {
  constructor(private readonly page: ExtensionPage) {}

  isDetached(): boolean {
    return this.page.isClosed();
  }

  url(): string {
    return this.page.url();
  }

  evaluate<R = unknown>(fnOrExpr: string | ((...args: unknown[]) => R), arg?: unknown): Promise<R> {
    return this.page.evaluate(fnOrExpr, arg);
  }

  locator(selector: string): ExtensionLocator {
    return this.page.locator(selector);
  }
}

export class ExtensionPage {
  public readonly tabId: number;
  public readonly ownedByAi: boolean;
  private currentUrl: string;
  private currentTitle: string;
  private closed = false;
  private readonly mainFrameAdapter: ExtensionFrame;
  private readonly closeListeners = new Set<() => void>();

  public readonly mouse = {
    wheel: async (deltaX: number, deltaY: number): Promise<void> => {
      // Scroll via DOM instead of CDP Input.dispatchMouseEvent (mouseWheel) to avoid
      // triggering macOS Chromium window focus activation.
      await this.evalExpression(
        `(function(dx, dy){
          var cx = Math.floor((window.innerWidth || 1280) / 2);
          var cy = Math.floor((window.innerHeight || 800) / 2);
          var target = document.elementFromPoint(cx, cy);
          var scroller = null;
          var cur = target;
          while (cur && cur !== document.body && cur !== document.documentElement) {
            var st = window.getComputedStyle(cur);
            var oy = st.overflowY;
            var ox = st.overflowX;
            var canY = dy !== 0 && (oy === 'auto' || oy === 'scroll' || oy === 'overlay') && cur.scrollHeight > cur.clientHeight + 2;
            var canX = dx !== 0 && (ox === 'auto' || ox === 'scroll' || ox === 'overlay') && cur.scrollWidth > cur.clientWidth + 2;
            if (canY || canX) { scroller = cur; break; }
            cur = cur.parentElement;
          }
          if (scroller) {
            scroller.scrollTop += dy;
            scroller.scrollLeft += dx;
          } else {
            window.scrollBy(dx, dy);
          }
        })(${JSON.stringify(deltaX)}, ${JSON.stringify(deltaY)})`
      );
    },
  };

  public readonly keyboard = {
    press: async (key: string): Promise<void> => {
      // Dispatch DOM keyboard events + default editing/submit behaviors without CDP
      // Input.dispatchKeyEvent so background tabs never yank OS focus on macOS.
      const { modifiers, def } = parseKeySpec(key);
      const payload = JSON.stringify({
        key: def.key,
        code: def.code,
        keyCode: def.keyCode,
        text: def.text || '',
        altKey: Boolean(modifiers & 1),
        ctrlKey: Boolean(modifiers & 2),
        metaKey: Boolean(modifiers & 4),
        shiftKey: Boolean(modifiers & 8),
      });
      await this.evalExpression(
        `(function(k){
          var el = document.activeElement || document.body || document.documentElement;
          if (!el) return;
          var win = (el.ownerDocument && el.ownerDocument.defaultView) ? el.ownerDocument.defaultView : window;
          var evInit = {
            key: k.key,
            code: k.code,
            keyCode: k.keyCode,
            which: k.keyCode,
            altKey: k.altKey,
            ctrlKey: k.ctrlKey,
            metaKey: k.metaKey,
            shiftKey: k.shiftKey,
            bubbles: true,
            cancelable: true,
            composed: true,
          };
          var downEv = new win.KeyboardEvent('keydown', evInit);
          var notCancelled = el.dispatchEvent(downEv);
          var tag = el.tagName ? el.tagName.toLowerCase() : '';
          var isTextInput = tag === 'input' || tag === 'textarea';
          function setNativeValue(node, nextVal) {
            var proto = node.tagName.toLowerCase() === 'textarea' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
            var desc = Object.getOwnPropertyDescriptor(proto, 'value');
            if (desc && desc.set) desc.set.call(node, nextVal); else node.value = nextVal;
            node.dispatchEvent(new win.Event('input', { bubbles: true }));
          }
          if (notCancelled) {
            if ((k.metaKey || k.ctrlKey) && k.key.toLowerCase() === 'a') {
              if (isTextInput && typeof el.select === 'function') {
                el.select();
              } else if (el.isContentEditable && win.getSelection) {
                var sel = win.getSelection();
                if (sel) { sel.selectAllChildren(el); }
              }
            } else if (k.key === 'Backspace' || k.key === 'Delete') {
              if (isTextInput) {
                var val = String(el.value || '');
                var start = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
                var end = typeof el.selectionEnd === 'number' ? el.selectionEnd : val.length;
                if (end > start) {
                  setNativeValue(el, val.slice(0, start) + val.slice(end));
                } else if (k.key === 'Backspace' && start > 0) {
                  setNativeValue(el, val.slice(0, start - 1) + val.slice(end));
                } else if (k.key === 'Delete' && end < val.length) {
                  setNativeValue(el, val.slice(0, start) + val.slice(end + 1));
                }
              } else if (el.isContentEditable) {
                el.textContent = '';
                el.dispatchEvent(new win.Event('input', { bubbles: true }));
              }
            } else if (k.key === 'Enter') {
              if (tag === 'textarea') {
                var tv = String(el.value || '');
                var ts = typeof el.selectionStart === 'number' ? el.selectionStart : tv.length;
                var te = typeof el.selectionEnd === 'number' ? el.selectionEnd : tv.length;
                setNativeValue(el, tv.slice(0, ts) + '\\n' + tv.slice(te));
              } else if (el.form) {
                if (typeof el.form.requestSubmit === 'function') {
                  el.form.requestSubmit();
                } else {
                  var submitBtn = el.form.querySelector('button[type="submit"], input[type="submit"], button:not([type])');
                  if (submitBtn && typeof submitBtn.click === 'function') submitBtn.click();
                  else if (typeof el.form.submit === 'function') el.form.submit();
                }
              } else if (tag === 'a' || tag === 'button' || (el.getAttribute && el.getAttribute('role') === 'button')) {
                if (typeof el.click === 'function') el.click();
              }
            } else if (k.text && !k.ctrlKey && !k.metaKey && !k.altKey) {
              if (isTextInput) {
                var iv = String(el.value || '');
                var is = typeof el.selectionStart === 'number' ? el.selectionStart : iv.length;
                var ie = typeof el.selectionEnd === 'number' ? el.selectionEnd : iv.length;
                setNativeValue(el, iv.slice(0, is) + k.text + iv.slice(ie));
              } else if (el.isContentEditable) {
                el.textContent = String(el.textContent || '') + k.text;
                el.dispatchEvent(new win.Event('input', { bubbles: true }));
              }
            }
          }
          el.dispatchEvent(new win.KeyboardEvent('keyup', evInit));
        })(${payload})`
      );
    },
    insertText: async (text: string): Promise<void> => {
      await this.evalExpression(
        `(function(txt){
          var el = document.activeElement;
          if (!el) return;
          var win = (el.ownerDocument && el.ownerDocument.defaultView) ? el.ownerDocument.defaultView : window;
          var tag = el.tagName ? el.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea') {
            var val = String(el.value || '');
            var start = typeof el.selectionStart === 'number' ? el.selectionStart : val.length;
            var end = typeof el.selectionEnd === 'number' ? el.selectionEnd : val.length;
            var nextVal = val.slice(0, start) + txt + val.slice(end);
            var proto = tag === 'textarea' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
            var desc = Object.getOwnPropertyDescriptor(proto, 'value');
            if (desc && desc.set) desc.set.call(el, nextVal); else el.value = nextVal;
            el.dispatchEvent(new win.Event('input', { bubbles: true }));
            el.dispatchEvent(new win.Event('change', { bubbles: true }));
          } else if (el.isContentEditable) {
            el.textContent = String(el.textContent || '') + txt;
            el.dispatchEvent(new win.Event('input', { bubbles: true }));
          }
        })(${JSON.stringify(text)})`
      );
    },
  };

  constructor(
    private readonly client: ExtensionBridgeClient,
    options: { tabId: number; url: string; title?: string; ownedByAi?: boolean }
  ) {
    this.tabId = options.tabId;
    this.currentUrl = options.url;
    this.currentTitle = options.title ?? '';
    this.ownedByAi = options.ownedByAi ?? true;
    this.mainFrameAdapter = new ExtensionFrame(this);
  }

  async cdp<T = unknown>(
    method: string,
    params: Record<string, unknown> = {},
    timeoutMs = 15_000
  ): Promise<T> {
    if (this.closed) {
      throw new Error('Target closed: extension tab is closed');
    }
    try {
      return await this.client.sendCommand<T>(
        'cdpCommand',
        { tabId: this.tabId, method, params },
        timeoutMs
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/No tab with id|Cannot attach|Detached/i.test(msg)) {
        this.markClosed();
      }
      throw err;
    }
  }

  async evalExpression<T = unknown>(expression: string, timeoutMs = 15_000): Promise<T> {
    const res = await this.cdp<CdpEvalResponse>(
      'Runtime.evaluate',
      {
        expression,
        returnByValue: true,
        awaitPromise: true,
      },
      timeoutMs
    );
    if (res?.exceptionDetails) {
      const detail =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'JavaScript evaluation failed';
      throw new Error(detail);
    }
    return res?.result?.value as T;
  }

  async evaluate<R = unknown>(
    fnOrExpr: string | ((...args: unknown[]) => R),
    arg?: unknown
  ): Promise<R> {
    if (typeof fnOrExpr === 'string') {
      return this.evalExpression<R>(fnOrExpr);
    }
    const argExpr = arg === undefined ? '' : JSON.stringify(arg);
    const expr = `(${fnOrExpr.toString()})(${argExpr})`;
    return this.evalExpression<R>(expr);
  }

  async refreshUrl(): Promise<string> {
    const info = await this.evalExpression<{ url: string; title: string }>(
      '({ url: window.location.href, title: document.title || "" })'
    );
    if (info && typeof info.url === 'string' && info.url) {
      this.currentUrl = info.url;
    }
    if (info && typeof info.title === 'string') {
      this.currentTitle = info.title;
    }
    return this.currentUrl;
  }

  url(): string {
    return this.currentUrl;
  }

  getCachedTitle(): string {
    return this.currentTitle;
  }

  updateMetadata(url: string, title?: string): void {
    if (url) this.currentUrl = url;
    if (typeof title === 'string') this.currentTitle = title;
  }

  async title(): Promise<string> {
    try {
      await this.refreshUrl();
    } catch {
      // Return last known title
    }
    return this.currentTitle;
  }

  isClosed(): boolean {
    return this.closed;
  }

  markClosed(): void {
    if (this.closed) return;
    this.closed = true;
    for (const listener of this.closeListeners) {
      try {
        listener();
      } catch {
        // Ignore listener error
      }
    }
    this.closeListeners.clear();
  }

  frames(): ExtensionFrame[] {
    return [this.mainFrameAdapter];
  }

  mainFrame(): ExtensionFrame {
    return this.mainFrameAdapter;
  }

  locator(selector: string): ExtensionLocator {
    return new ExtensionLocator(this, { kind: 'css', selector });
  }

  getByText(text: string, opts?: { exact?: boolean }): ExtensionLocator {
    return new ExtensionLocator(this, { kind: 'text', text, exact: Boolean(opts?.exact) });
  }

  async goto(
    url: string,
    opts?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle'; timeout?: number }
  ): Promise<void> {
    const timeoutMs = opts?.timeout ?? 15_000;
    const res = await this.client.sendCommand<{ tabId: number; url: string; title?: string }>(
      'navigateTab',
      { tabId: this.tabId, url, timeoutMs },
      timeoutMs + 2000
    );
    this.currentUrl = res?.url || url;
    if (typeof res?.title === 'string') {
      this.currentTitle = res.title;
    }
  }

  async waitForLoadState(
    state: 'load' | 'domcontentloaded' | 'networkidle' = 'domcontentloaded',
    opts?: { timeout?: number }
  ): Promise<void> {
    const timeout = opts?.timeout ?? 1500;
    const deadline = Date.now() + timeout;
    while (true) {
      const ready = await this.evalExpression<string>('document.readyState').catch(() => 'complete');
      if (state === 'domcontentloaded' && (ready === 'interactive' || ready === 'complete')) {
        await this.refreshUrl().catch(() => {});
        return;
      }
      if (ready === 'complete') {
        await this.refreshUrl().catch(() => {});
        return;
      }
      if (Date.now() >= deadline) return;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  async waitForURL(
    matcher: string | RegExp | ((url: URL) => boolean),
    opts?: { timeout?: number }
  ): Promise<void> {
    const timeout = opts?.timeout ?? 5000;
    const deadline = Date.now() + timeout;
    while (true) {
      const href = await this.refreshUrl().catch(() => this.currentUrl);
      let ok = false;
      if (typeof matcher === 'string') {
        ok = href === matcher || href.includes(matcher);
      } else if (matcher instanceof RegExp) {
        ok = matcher.test(href);
      } else {
        try {
          ok = matcher(new URL(href));
        } catch {
          ok = false;
        }
      }
      if (ok) return;
      if (Date.now() >= deadline) {
        throw new Error(`Timed out after ${timeout}ms waiting for URL`);
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  async waitForEvent(event: string): Promise<never> {
    throw new Error(
      `Event "${event}" is not directly supported in Companion Extension mode; target the <input type="file"> element directly for uploads.`
    );
  }

  async screenshot(opts?: {
    type?: 'jpeg' | 'png';
    quality?: number;
    fullPage?: boolean;
    timeout?: number;
  }): Promise<Buffer> {
    const res = await this.cdp<{ data?: string }>(
      'Page.captureScreenshot',
      {
        format: opts?.type === 'png' ? 'png' : 'jpeg',
        ...(opts?.type !== 'png' ? { quality: opts?.quality ?? 75 } : {}),
        ...(opts?.fullPage ? { captureBeyondViewport: true } : {}),
      },
      opts?.timeout ?? 10000
    );
    if (!res?.data) {
      throw new Error('Empty screenshot response from companion extension');
    }
    return Buffer.from(res.data, 'base64');
  }

  async close(): Promise<void> {
    if (this.closed) return;
    this.markClosed();
    if (this.ownedByAi) {
      await this.client.sendCommand('closeTab', { tabId: this.tabId }).catch(() => {});
    } else {
      await this.client.sendCommand('detachTab', { tabId: this.tabId }).catch(() => {});
    }
  }

  on(event: string, listener: (...args: unknown[]) => void): this {
    if (event === 'close') {
      this.closeListeners.add(() => listener());
    }
    return this;
  }

  asPlaywrightPage(): Page {
    return this as unknown as Page;
  }
}
