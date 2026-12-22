import type { Frame, Page } from 'playwright-core';
import type {
  ActionKind,
  DistillOptions,
  DistillationResult,
  DistilledCandidate,
} from './types.js';

export * from './types.js';

interface RawFrameElement {
  localId: string;
  tagName: string;
  role: string;
  name: string;
  contextAnchor: string;
  inputType?: string;
  disabled: boolean;
  checked?: boolean;
  expanded?: boolean;
  inViewport: boolean;
  inModal: boolean;
  inShadow?: boolean;
  inIframe?: boolean;
}

interface RawFrameCapture {
  hasVisibleModal: boolean;
  rawTextBytes: number;
  skippedCrossOriginFrames?: number;
  elements: RawFrameElement[];
}

// Pure browser-side script string to prevent tsx/esbuild from injecting __name helpers into frame.evaluate
const BROWSER_CAPTURE_SCRIPT = `(function(fIdx, includeHiddenFileInputs, pierceSameOriginIframes) {
  var skippedCrossOriginFrames = 0;
  var rootEntries = [];
  var visitedRoots = new Set();
  function isOverlayHost(el) {
    return Boolean(el && el.getAttribute && el.getAttribute('data-airbrowse-overlay') === '1');
  }
  function getComposedParent(el) {
    if (!el) return null;
    if (el.parentElement) return el.parentElement;
    var rn = typeof el.getRootNode === 'function' ? el.getRootNode() : null;
    if (rn && rn.host) return rn.host;
    var doc = el.ownerDocument;
    if (doc && doc !== document && doc.defaultView && doc.defaultView.frameElement) {
      return doc.defaultView.frameElement;
    }
    return null;
  }
  function collectRoots(root, inShadow, inIframe, depth) {
    if (!root || visitedRoots.has(root) || depth > 8 || rootEntries.length >= 64) return;
    visitedRoots.add(root);
    rootEntries.push({ root: root, inShadow: inShadow, inIframe: inIframe });
    var all = [];
    try {
      all = root.querySelectorAll('*');
    } catch (e) {
      return;
    }
    for (var ri = 0; ri < all.length; ri++) {
      var node = all[ri];
      if (isOverlayHost(node)) continue;
      if (node.shadowRoot) {
        collectRoots(node.shadowRoot, true, inIframe, depth + 1);
      }
      if (pierceSameOriginIframes && node.tagName && node.tagName.toLowerCase() === 'iframe') {
        try {
          var iframeDoc = node.contentDocument;
          if (iframeDoc && iframeDoc.documentElement) {
            collectRoots(iframeDoc, inShadow, true, depth + 1);
          } else {
            skippedCrossOriginFrames += 1;
          }
        } catch (e) {
          skippedCrossOriginFrames += 1;
        }
      }
    }
  }
  collectRoots(document, false, false, 0);
  rootEntries.forEach(function(entry) {
    try {
      entry.root.querySelectorAll('[data-sb-id]').forEach(function(oldEl) {
        oldEl.removeAttribute('data-sb-id');
      });
    } catch (e) {}
  });
  function clean(s, max) {
    return String(s || '').replace(/\\s+/g, ' ').trim().slice(0, max || 72);
  }
  function getElStyle(el) {
    var win = (el && el.ownerDocument && el.ownerDocument.defaultView) ? el.ownerDocument.defaultView : window;
    return win.getComputedStyle(el);
  }
  function isVisible(el) {
    var style = getElStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    var rect = el.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1;
  }
  function isBlockingModal(el) {
    if (!isVisible(el)) return false;
    // Never treat small navigation dropdowns inside header/nav as blocking modals
    if (el.closest('header, nav') && el.getAttribute('aria-modal') !== 'true') {
      return false;
    }
    var ariaModal = el.getAttribute('aria-modal');
    if (ariaModal === 'false') return false;
    var role = (el.getAttribute('role') || '').toLowerCase();
    if (role === 'menu' || role === 'listbox' || role === 'tooltip') return false;
    var rect = el.getBoundingClientRect();
    if (ariaModal === 'true' || el.tagName.toLowerCase() === 'dialog') {
      return rect.width >= 180 && rect.height >= 100;
    }
    // Generic [role="dialog"] without aria-modal="true": require modal-like dimensions
    return rect.width >= 320 && rect.height >= 200;
  }

  function isAirBrowseOverlay(el) {
    var cur = el;
    while (cur) {
      if (isOverlayHost(cur)) return true;
      if (typeof cur.closest === 'function' && cur.closest('[data-airbrowse-overlay="1"]')) return true;
      cur = getComposedParent(cur);
    }
    return false;
  }
  var modalSelectors = '[role="dialog"], [aria-modal="true"], dialog[open], .ant-modal, .el-dialog, [data-state="open"][role="dialog"]';
  var visibleModals = [];
  rootEntries.forEach(function(entry) {
    try {
      Array.from(entry.root.querySelectorAll(modalSelectors)).forEach(function(el) {
        if (!isAirBrowseOverlay(el) && isBlockingModal(el)) visibleModals.push(el);
      });
    } catch (e) {}
  });
  var activeModal = visibleModals.length > 0 ? visibleModals[visibleModals.length - 1] : null;

  var interactiveSelector = [
    'button',
    'a[href]',
    'input',
    'select',
    'textarea',
    'summary',
    '[role="button"]',
    '[role="link"]',
    '[role="tab"]',
    '[role="menuitem"]',
    '[role="option"]',
    '[role="checkbox"]',
    '[role="radio"]',
    '[role="switch"]',
    '[role="combobox"]',
    '[role="textbox"]',
    '[contenteditable="true"]',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  var candidateSet = new Set();
  var candidateMeta = new Map();
  rootEntries.forEach(function(entry) {
    try {
      Array.from(entry.root.querySelectorAll(interactiveSelector)).forEach(function(el) {
        if (isAirBrowseOverlay(el)) return;
        if (!candidateSet.has(el)) {
          candidateSet.add(el);
          candidateMeta.set(el, { inShadow: entry.inShadow, inIframe: entry.inIframe });
        }
      });
    } catch (e) {}
  });

  for (var re = 0; re < rootEntries.length; re++) {
    if (candidateSet.size > 600) break;
    var rEntry = rootEntries[re];
    var extraNodes = [];
    try {
      extraNodes = Array.from(rEntry.root.querySelectorAll('div, span, li, label, svg'));
    } catch (e) {
      continue;
    }
    for (var n = 0; n < extraNodes.length; n++) {
      if (candidateSet.size > 600) break;
      var extra = extraNodes[n];
      if (candidateSet.has(extra)) continue;
      if (isAirBrowseOverlay(extra)) continue;
      if (!isVisible(extra)) continue;
      var extraStyle = getElStyle(extra);
      if (extraStyle.cursor !== 'pointer') continue;
      // Skip pointer-styled inner elements that already live inside a native interactive ancestor
      if (extra.closest('button, a[href], [role="button"], [role="option"], [role="menuitem"], [role="tab"], [role="radio"], [role="checkbox"]')) {
        continue;
      }
      var extraRect = extra.getBoundingClientRect();
      if (extraRect.width > 650 && extraRect.height > 260) continue;
      var extraText = clean(extra.textContent, 60);
      var extraAria = clean(extra.getAttribute('aria-label') || extra.getAttribute('title'), 60);
      if (!extraText && !extraAria) continue;
      candidateSet.add(extra);
      candidateMeta.set(extra, { inShadow: rEntry.inShadow, inIframe: rEntry.inIframe });
    }
  }

  function isNativeFormControl(el) {
    var tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select';
  }

  function isNativeCheckable(el) {
    if (el.tagName.toLowerCase() !== 'input') return false;
    var t = (el.getAttribute('type') || '').toLowerCase();
    return t === 'radio' || t === 'checkbox';
  }

  function isFileInput(el) {
    return el.tagName.toLowerCase() === 'input' && (el.getAttribute('type') || '').toLowerCase() === 'file';
  }

  function getLabelText(el) {
    var id = el.getAttribute('id');
    if (id) {
      var label = document.querySelector('label[for="' + CSS.escape(id) + '"]');
      if (label) return clean(label.textContent, 60);
    }
    var parentLabel = el.closest('label');
    if (parentLabel) return clean(parentLabel.textContent, 60);
    var parentRoleWrap = el.closest('[role="radio"], [role="checkbox"], [role="option"], [role="button"]');
    if (parentRoleWrap && parentRoleWrap !== el) {
      var wrapText = clean(parentRoleWrap.textContent, 60);
      if (wrapText) return wrapText;
    }
    return '';
  }

  function getContextAnchor(el) {
    var tr = el.closest('tr');
    if (tr) {
      var cells = Array.from(tr.querySelectorAll('td, th'))
        .map(function(c) { return clean(c.textContent, 24); })
        .filter(Boolean)
        .slice(0, 2);
      if (cells.length > 0) return 'row "' + cells.join(' | ') + '"';
    }

    var modal = el.closest('[role="dialog"], [aria-modal="true"], dialog[open], .ant-modal, .el-dialog');
    if (modal && isBlockingModal(modal)) {
      var mHeading = modal.querySelector('h1, h2, h3, h4, .ant-modal-title, .el-dialog__title');
      var mText = clean(mHeading ? mHeading.textContent : '', 36);
      if (mText) return 'modal "' + mText + '"';
      return 'modal';
    }

    var container = el.closest('form, section, article, [role="region"], .card, .ant-card');
    if (container) {
      var cHeading = container.querySelector('h1, h2, h3, h4, h5, h6, legend, .card-title, .ant-card-head-title');
      if (cHeading && !cHeading.contains(el)) {
        var cText = clean(cHeading.textContent, 36);
        if (cText) return cText;
      }
    }

    var parent = el.parentElement;
    for (var depth = 0; depth < 5 && parent; depth++) {
      var pTag = parent.tagName.toLowerCase();
      if (pTag === 'body' || pTag === 'html' || pTag === 'main') break;
      var cls = typeof parent.className === 'string' ? parent.className.toLowerCase() : '';
      var isCardLike =
        pTag === 'li' ||
        parent.hasAttribute('data-card') ||
        parent.hasAttribute('data-item') ||
        /\b(?:card|item|panel|tile|endpoint|product)\b|[-_](?:card|item|panel|tile)/.test(cls);
      if (isCardLike || parent.querySelectorAll('button, a[href], input, select, textarea').length <= 12) {
        var heading = parent.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"], [class*="name"], [class*="heading"], strong, dt');
        if (heading && !heading.contains(el)) {
          var hText = clean(heading.textContent, 36);
          if (hText) return hText;
        }
      }
      parent = parent.parentElement;
    }

    return '';
  }

  // Filter visibility first (allow hidden input[type="file"] when upload mode is requested)
  var rawList = [];
  candidateSet.forEach(function(el) {
    var tagName = el.tagName.toLowerCase();
    var inputType = tagName === 'input' ? (el.getAttribute('type') || 'text').toLowerCase() : undefined;
    if (inputType === 'hidden') return;
    if (isFileInput(el)) {
      if (!includeHiddenFileInputs && !isVisible(el)) return;
      rawList.push(el);
      return;
    }
    if (!isVisible(el)) return;
    rawList.push(el);
  });

  // Deduplicate nested interactive controls in the same click target:
  // 1) Native radio/checkbox/input/select wins over wrapping label/div/span/[role="radio"]
  // 2) Clickable parent (button/a/[role="button"]/[role="option"]) wins over inner non-input text/icon nodes
  var dedupedList = [];
  var dropped = new Set();

  for (var i = 0; i < rawList.length; i++) {
    var a = rawList[i];
    if (dropped.has(a)) continue;
    var aTag = a.tagName.toLowerCase();

    // If a is a wrapper containing a single native checkable/file/form control, drop the wrapper
    if (!isNativeFormControl(a)) {
      var innerControls = Array.from(a.querySelectorAll('input:not([type="hidden"]), select, textarea')).filter(function(c) {
        return rawList.indexOf(c) !== -1;
      });
      if (innerControls.length === 1 && (aTag === 'label' || aTag === 'div' || aTag === 'span' || aTag === 'li' || isNativeCheckable(innerControls[0]) || isFileInput(innerControls[0]))) {
        dropped.add(a);
        continue;
      }
    }

    // Check if a has an interactive ancestor in rawList that should absorb a
    var anc = a.parentElement;
    var absorbedByAncestor = false;
    while (anc) {
      if (!dropped.has(anc) && rawList.indexOf(anc) !== -1) {
        if (isNativeFormControl(a)) {
          // Native control inside a generic wrapper: drop the wrapper instead
          var ancTag = anc.tagName.toLowerCase();
          if (ancTag !== 'button' && ancTag !== 'a') {
            dropped.add(anc);
          }
        } else {
          // Non-input element inside another clickable element: drop the inner duplicate
          absorbedByAncestor = true;
          break;
        }
      }
      anc = anc.parentElement;
    }
    if (absorbedByAncestor) {
      dropped.add(a);
    }
  }

  for (var j = 0; j < rawList.length; j++) {
    if (!dropped.has(rawList[j])) {
      dedupedList.push(rawList[j]);
    }
  }

  var elements = [];
  var idx = 0;

  dedupedList.forEach(function(el) {
    var tagName = el.tagName.toLowerCase();
    var inputType = tagName === 'input' ? (el.getAttribute('type') || 'text').toLowerCase() : undefined;

    var roleAttr = clean(el.getAttribute('role'), 24).toLowerCase();
    var role = roleAttr || (
      tagName === 'a' ? 'link' :
      tagName === 'button' ? 'button' :
      tagName === 'select' ? 'combobox' :
      tagName === 'textarea' ? 'textbox' :
      tagName === 'input' ? (
        inputType === 'checkbox' ? 'checkbox' :
        inputType === 'radio' ? 'radio' :
        inputType === 'file' ? 'file' :
        (inputType === 'submit' || inputType === 'button') ? 'button' :
        'textbox'
      ) : (el.isContentEditable ? 'textbox' : 'button')
    );

    var labelText = getLabelText(el);
    var ariaLabel = clean(el.getAttribute('aria-label') || el.getAttribute('title'), 72);
    var placeholder = clean(el.getAttribute('placeholder'), 48);
    var innerText = clean(el.innerText || el.textContent, 72);

    var name = ariaLabel || labelText || innerText || placeholder || clean(el.getAttribute('name'), 40) || (inputType === 'file' ? 'file upload' : '');
    if (!name) return;

    var rect = el.getBoundingClientRect();
    var inViewport = isFileInput(el)
      ? true
      : (rect.bottom >= 0 && rect.right >= 0 && rect.top <= window.innerHeight && rect.left <= window.innerWidth);
    var inModal = activeModal ? activeModal.contains(el) : false;

    var disabled = Boolean(el.disabled) || el.getAttribute('aria-disabled') === 'true';
    var checked = (role === 'checkbox' || role === 'radio' || role === 'switch')
      ? Boolean(el.checked) || el.getAttribute('aria-checked') === 'true'
      : undefined;

    var ariaExpanded = el.getAttribute('aria-expanded');
    var expanded = ariaExpanded === 'true' ? true : ariaExpanded === 'false' ? false : undefined;

    idx += 1;
    var localId = fIdx === 0 ? ('e' + idx) : ('f' + fIdx + 'e' + idx);
    el.setAttribute('data-sb-id', localId);
    var metaInfo = candidateMeta.get(el) || { inShadow: false, inIframe: false };

    elements.push({
      localId: localId,
      tagName: tagName,
      role: role,
      name: name,
      contextAnchor: getContextAnchor(el),
      inputType: inputType,
      disabled: disabled,
      checked: checked,
      expanded: expanded,
      inViewport: inViewport,
      inModal: inModal,
      inShadow: metaInfo.inShadow || undefined,
      inIframe: metaInfo.inIframe || undefined
    });
  });

  var rawHtmlLen = document.body ? document.body.innerHTML.length : 0;
  var rawTextLen = document.body ? (document.body.innerText || '').length : 0;
  var rawTextBytes = Math.max(rawTextLen * 2, Math.min(rawHtmlLen, 120000));

  return {
    hasVisibleModal: Boolean(activeModal),
    rawTextBytes: rawTextBytes,
    skippedCrossOriginFrames: skippedCrossOriginFrames,
    elements: elements
  };
})`;

export function estimateTokens(text: string): number {
  if (!text) return 0;
  let cjkCount = 0;
  let otherCount = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0x3040 && code <= 0x30ff) ||
      (code >= 0xac00 && code <= 0xd7af)
    ) {
      cjkCount += 1;
    } else {
      otherCount += 1;
    }
  }
  return Math.ceil(cjkCount * 0.75 + otherCount / 3.8);
}

function tokenizeIntent(intent?: string): string[] {
  if (!intent) return [];
  const normalized = intent.toLowerCase().trim();
  const asciiTokens = normalized.match(/[a-z0-9_-]{2,}/g) ?? [];
  const cjkRuns = normalized.match(/[\u4e00-\u9fff]{2,}/g) ?? [];
  const cjkGrams: string[] = [];
  for (const run of cjkRuns) {
    cjkGrams.push(run);
    for (let i = 0; i < run.length - 1; i += 1) {
      cjkGrams.push(run.slice(i, i + 2));
    }
  }
  return Array.from(new Set([...asciiTokens, ...cjkGrams]));
}

function isActionCompatible(action: ActionKind | undefined, tagName: string, role: string, inputType?: string): number {
  if (!action) return 0;
  if (action === 'fill') {
    if (tagName === 'input' || tagName === 'textarea' || role === 'textbox' || role === 'searchbox') {
      return 30;
    }
    return -15;
  }
  if (action === 'upload') {
    if (inputType === 'file' || role === 'file') {
      return 45;
    }
    if (tagName === 'button' || role === 'button') {
      return 15;
    }
    return -15;
  }
  if (action === 'select') {
    if (tagName === 'select' || role === 'combobox' || role === 'listbox') {
      return 30;
    }
    return -10;
  }
  if (action === 'check') {
    if (role === 'checkbox' || role === 'radio' || role === 'switch') {
      return 30;
    }
    return -10;
  }
  if (action === 'click') {
    if (
      tagName === 'button' ||
      tagName === 'a' ||
      role === 'button' ||
      role === 'link' ||
      role === 'tab' ||
      role === 'menuitem' ||
      role === 'radio' ||
      role === 'option'
    ) {
      return 18;
    }
  }
  return 0;
}

export function formatCandidateLine(candidate: {
  id: string;
  role: string;
  name: string;
  contextAnchor: string;
  disabled: boolean;
  checked?: boolean;
  expanded?: boolean;
  frameIndex: number;
  inShadow?: boolean;
  inIframe?: boolean;
}): string {
  const safeName = candidate.name.replace(/\s+/g, ' ').trim().slice(0, 72);
  const safeAnchor = candidate.contextAnchor.replace(/\s+/g, ' ').trim().slice(0, 64);
  const flags: string[] = [];
  if (safeAnchor) flags.push(`in:${safeAnchor}`);
  if (candidate.frameIndex > 0) flags.push(`frame:${candidate.frameIndex}`);
  else if (candidate.inIframe) flags.push('iframe');
  if (candidate.inShadow) flags.push('shadow');
  if (candidate.disabled) flags.push('disabled');
  if (candidate.checked !== undefined) flags.push(candidate.checked ? 'checked' : 'unchecked');
  if (candidate.expanded !== undefined) flags.push(candidate.expanded ? 'expanded' : 'collapsed');
  const meta = flags.length > 0 ? ` (${flags.join(', ')})` : '';
  return `[${candidate.id}] ${candidate.role} "${safeName}"${meta}`;
}

async function captureFrame(
  frame: Frame,
  frameIndex: number,
  includeHiddenFileInputs: boolean,
  pierceSameOriginIframes = false
): Promise<RawFrameCapture> {
  return frame.evaluate(
    `(${BROWSER_CAPTURE_SCRIPT})(${frameIndex}, ${includeHiddenFileInputs ? 'true' : 'false'}, ${pierceSameOriginIframes ? 'true' : 'false'})`
  ) as Promise<RawFrameCapture>;
}

export function selectCandidatesWithinBudget(
  rawCandidates: Omit<DistilledCandidate, 'score' | 'compactLine'>[],
  options: {
    intent?: string;
    action?: ActionKind;
    scopeText?: string;
    hasVisibleModal: boolean;
    maxCandidates: number;
    maxDistillTokens: number;
    headerText: string;
  }
): {
  selected: DistilledCandidate[];
  truncated: boolean;
  estimatedTokens: number;
  stateText: string;
  scope: 'modal' | 'page';
  modalCandidateCount: number;
  pageBodyCandidateCount: number;
} {
  const intentTokens = tokenizeIntent(options.intent);
  const scopeTokens = tokenizeIntent(options.scopeText);
  const modalCandidates = options.hasVisibleModal
    ? rawCandidates.filter((c) => c.inModal)
    : [];
  const pageBodyCandidates = rawCandidates.filter((c) => !c.inModal);

  // Guard against stale/popover modals locking out main-page form inputs:
  // If action is 'fill' or 'upload' and modal has 0 compatible controls while page body has them, use 'page' scope.
  let useModalScope = modalCandidates.length > 0;
  if (useModalScope && (options.action === 'fill' || options.action === 'upload')) {
    const modalHasCompatible = modalCandidates.some(
      (c) => isActionCompatible(options.action, c.tagName, c.role, c.inputType) > 0
    );
    const bodyHasCompatible = pageBodyCandidates.some(
      (c) => isActionCompatible(options.action, c.tagName, c.role, c.inputType) > 0
    );
    if (!modalHasCompatible && bodyHasCompatible) {
      useModalScope = false;
    }
  }

  const scope: 'modal' | 'page' = useModalScope ? 'modal' : 'page';
  const pool = scope === 'modal' ? modalCandidates : rawCandidates;

  const normIntent = (options.intent ?? '')
    .replace(/[\s\u00a0]+/g, ' ')
    .replace(/[*：:]+$/g, '')
    .trim()
    .toLowerCase();
  const strippedIntent = normIntent
    .replace(/^(click|tap|press|fill|enter|input|type|select|choose|check|toggle|upload|点击|点按|输入|填写|填入|选择|勾选|切换|上传)\s*/i, '')
    .replace(/\s*(button|btn|input|field|textbox|textarea|checkbox|radio|switch|tab|link|按钮|输入框|文本框|字段|选项|开关)$/i, '')
    .trim();

  const scored: DistilledCandidate[] = pool.map((candidate) => {
    let score = 0;
    if (candidate.inModal) score += 40;
    if (candidate.inViewport) score += 20;
    if (!candidate.disabled) score += 5;
    score += isActionCompatible(options.action, candidate.tagName, candidate.role, candidate.inputType);

    const normName = candidate.name
      .replace(/[\s\u00a0]+/g, ' ')
      .replace(/[*：:]+$/g, '')
      .trim()
      .toLowerCase();
    if (normName && (normName === normIntent || (strippedIntent && normName === strippedIntent))) {
      score += 120;
    }

    const searchable = `${candidate.name} ${candidate.contextAnchor}`.toLowerCase();
    for (const token of intentTokens) {
      if (searchable.includes(token)) {
        score += 18;
      }
    }
    for (const token of scopeTokens) {
      if (searchable.includes(token)) {
        score += 14;
      }
    }

    const compactLine = formatCandidateLine(candidate);
    return {
      ...candidate,
      score,
      compactLine,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const hardCandidateCap = Math.max(1, Math.min(254, options.maxCandidates));
  const selected: DistilledCandidate[] = [];
  let runningTokens = estimateTokens(options.headerText) + 40;
  let truncated = false;

  for (const item of scored) {
    if (selected.length >= hardCandidateCap) {
      truncated = true;
      break;
    }
    // Empirically calibrated against live gemini-decision-1 usage (stateText + criteria + JSON framing)
    const lineTokens = estimateTokens(item.compactLine) + 24;
    if (selected.length > 0 && runningTokens + lineTokens > options.maxDistillTokens) {
      truncated = true;
      break;
    }
    selected.push(item);
    runningTokens += lineTokens;
  }

  const stateLines = [
    options.headerText,
    `Scope: ${scope}${truncated ? ` (truncated from ${pool.length} candidates)` : ''}`,
    ...selected.map((c) => c.compactLine),
  ];
  const stateText = stateLines.join('\n');

  return {
    selected,
    truncated,
    estimatedTokens: estimateTokens(stateText),
    stateText,
    scope,
    modalCandidateCount: modalCandidates.length,
    pageBodyCandidateCount: pageBodyCandidates.length,
  };
}

export async function distillPage(
  page: Page,
  options: DistillOptions
): Promise<DistillationResult> {
  const title = await page.title().catch(() => '');
  const url = page.url();
  const frames = page.frames();
  const includeHiddenFileInputs = options.action === 'upload';

  const rawCandidates: Omit<DistilledCandidate, 'score' | 'compactLine'>[] = [];
  let hasVisibleModal = false;
  let totalRawSnapshotBytes = 0;
  let skippedCrossOriginFrames = 0;

  const pierceSameOriginIframes = frames.length <= 1;
  for (let i = 0; i < frames.length; i += 1) {
    const frame = frames[i];
    if (!frame || frame.isDetached()) continue;
    try {
      const captured = await captureFrame(frame, i, includeHiddenFileInputs, pierceSameOriginIframes && i === 0);
      totalRawSnapshotBytes += captured.rawTextBytes;
      skippedCrossOriginFrames += captured.skippedCrossOriginFrames ?? 0;
      if (i === 0 && captured.hasVisibleModal) {
        hasVisibleModal = true;
      }
      const frameUrl = frame.url();
      for (const el of captured.elements) {
        rawCandidates.push({
          id: el.localId,
          frameIndex: i,
          frameUrl,
          tagName: el.tagName,
          role: el.role,
          name: el.name,
          contextAnchor: el.contextAnchor,
          inputType: el.inputType,
          disabled: el.disabled,
          checked: el.checked,
          expanded: el.expanded,
          inViewport: el.inViewport,
          inModal: el.inModal,
          inShadow: el.inShadow,
          inIframe: el.inIframe,
          fingerprint: {
            tagName: el.tagName,
            role: el.role,
            name: el.name,
            disabled: el.disabled,
          },
        });
      }
    } catch (error) {
      if (i === 0) {
        throw error;
      }
      skippedCrossOriginFrames += 1;
    }
  }

  let safeUrl = url;
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
      safeUrl = `${parsedUrl.origin}${parsedUrl.pathname}`;
    }
  } catch {
    // Keep non-standard URL as-is
  }
  const headerText = `Page: "${title}" | URL: ${safeUrl}${skippedCrossOriginFrames > 0 ? ` | SkippedCrossOriginFrames: ${skippedCrossOriginFrames}` : ''}`;

  const budgeted = selectCandidatesWithinBudget(rawCandidates, {
    intent: options.intent,
    action: options.action,
    scopeText: options.scopeText,
    hasVisibleModal,
    maxCandidates: options.maxCandidates,
    maxDistillTokens: options.maxDistillTokens,
    headerText,
  });

  return {
    observationVersion: options.observationVersion,
    url,
    title,
    scope: budgeted.scope,
    modalCandidateCount: budgeted.modalCandidateCount,
    pageBodyCandidateCount: budgeted.pageBodyCandidateCount,
    candidates: budgeted.selected,
    totalCollected: rawCandidates.length,
    truncated: budgeted.truncated,
    skippedCrossOriginFrames,
    estimatedTokens: budgeted.estimatedTokens,
    rawSnapshotBytes: totalRawSnapshotBytes,
    stateText: budgeted.stateText,
  };
}
