import type { Page } from 'playwright-core';

export interface TablePaginationHint {
  hasNextPage: boolean;
  nextLabel?: string;
  pageInfo?: string;
}

export interface ExtractedTableData {
  tableIndex: number;
  tableCount: number;
  caption?: string;
  headers: string[];
  rows: string[][];
  totalRows: number;
  rowOffset: number;
  rowLimit: number;
  hasMoreRows: boolean;
  nextRowOffset?: number;
  pagination: TablePaginationHint;
  pagedToNext?: boolean;
  scopeMatched?: boolean;
  rawBytes: number;
}

// Pure ES5 browser-side structured table extractor (supports Shadow DOM & same-origin iframes, immune to tsx __name)
export const TABLE_EXTRACT_SCRIPT = `(function(opts) {
  var scopeText = (opts && opts.scope ? String(opts.scope) : '').trim();
  var tableIndex = opts && typeof opts.tableIndex === 'number' ? Math.max(0, Math.floor(opts.tableIndex)) : 0;
  var rowOffset = opts && typeof opts.rowOffset === 'number' ? Math.max(0, Math.floor(opts.rowOffset)) : 0;
  var rowLimit = opts && typeof opts.rowLimit === 'number' ? Math.max(1, Math.min(200, Math.floor(opts.rowLimit))) : 50;

  function norm(str) {
    return String(str || '').replace(/\\s+/g, ' ').trim();
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')) return false;
    var rect = el.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1;
  }

  function collectRoots(root, out) {
    if (!root) return;
    out.push(root);
    var all = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.shadowRoot) {
        collectRoots(el.shadowRoot, out);
      }
      if (el.tagName === 'IFRAME') {
        try {
          var idoc = el.contentDocument || (el.contentWindow && el.contentWindow.document);
          if (idoc) collectRoots(idoc, out);
        } catch (e) {}
      }
    }
  }

  function findScopeRoot(roots, needle) {
    if (!needle) return { root: null, matched: undefined };
    for (var i = 0; i < roots.length; i++) {
      try {
        var byCss = roots[i].querySelector(needle);
        if (byCss) return { root: byCss, matched: true };
      } catch (e) {}
    }
    var lower = needle.toLowerCase();
    for (var j = 0; j < roots.length; j++) {
      var secs = roots[j].querySelectorAll('table, [role="table"], [role="grid"], main, section, article, [class*="table"], [class*="card"]');
      for (var k = 0; k < secs.length; k++) {
        if (norm(secs[k].textContent).toLowerCase().indexOf(lower) !== -1) {
          return { root: secs[k], matched: true };
        }
      }
    }
    return { root: null, matched: false };
  }

  function extractHtmlTable(tbl) {
    var captionEl = tbl.querySelector('caption');
    var caption = captionEl ? norm(captionEl.textContent) : norm(tbl.getAttribute('aria-label'));
    var headers = [];
    var rows = [];
    var thead = tbl.querySelector('thead');
    var headerRows = thead ? thead.querySelectorAll('tr') : [];
    if (headerRows.length > 0) {
      var hCells = headerRows[headerRows.length - 1].querySelectorAll('th, td');
      for (var h = 0; h < hCells.length; h++) {
        headers.push(norm(hCells[h].innerText || hCells[h].textContent));
      }
    }
    var bodyTrs = tbl.querySelectorAll('tbody > tr');
    if (bodyTrs.length === 0) {
      bodyTrs = tbl.querySelectorAll('tr');
    }
    for (var r = 0; r < bodyTrs.length; r++) {
      var tr = bodyTrs[r];
      if (thead && thead.contains(tr)) continue;
      if (tr.closest && tr.closest('table') !== tbl) continue;
      var cells = tr.querySelectorAll('th, td');
      if (cells.length === 0) continue;
      var vals = [];
      var allTh = true;
      var nonEmpty = false;
      for (var c = 0; c < cells.length; c++) {
        if (cells[c].tagName !== 'TH') allTh = false;
        var txt = norm(cells[c].innerText || cells[c].textContent);
        if (txt) nonEmpty = true;
        vals.push(txt);
      }
      if (!nonEmpty) continue;
      if (headers.length === 0 && r === 0 && allTh) {
        headers = vals;
      } else {
        rows.push(vals);
      }
    }
    return { caption: caption, headers: headers, rows: rows };
  }

  function extractAriaTable(tbl) {
    var caption = norm(tbl.getAttribute('aria-label'));
    var headers = [];
    var rows = [];
    var colHeaders = tbl.querySelectorAll('[role="columnheader"]');
    for (var h = 0; h < colHeaders.length; h++) {
      headers.push(norm(colHeaders[h].innerText || colHeaders[h].textContent));
    }
    var rowEls = tbl.querySelectorAll('[role="row"]');
    for (var r = 0; r < rowEls.length; r++) {
      var cells = rowEls[r].querySelectorAll('[role="cell"], [role="gridcell"]');
      if (cells.length === 0) continue;
      var vals = [];
      var nonEmpty = false;
      for (var c = 0; c < cells.length; c++) {
        var txt = norm(cells[c].innerText || cells[c].textContent);
        if (txt) nonEmpty = true;
        vals.push(txt);
      }
      if (nonEmpty) rows.push(vals);
    }
    return { caption: caption, headers: headers, rows: rows };
  }

  function findPagination(tbl, doc) {
    var container = tbl.closest ? (tbl.closest('[class*="table"], [class*="grid"], section, main, article') || doc) : doc;
    var candidates = container.querySelectorAll('button, a, [role="button"], li.ant-pagination-next, .btn-next');
    var nextRe = /^(next|next page|下一页|下页|后一页|>|»|›)$/i;
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!isVisible(el)) continue;
      var disabled = el.disabled || el.getAttribute('aria-disabled') === 'true' || /(?:^|\\s)(?:disabled|ant-pagination-disabled|is-disabled)(?:\\s|$)/i.test(el.className || '');
      if (disabled) continue;
      var label = norm(el.innerText || el.textContent || el.getAttribute('aria-label') || el.getAttribute('title'));
      var cls = String(el.className || '');
      if (nextRe.test(label) || /pagination-next|btn-next|next-page/i.test(cls) || /next page|下一页/i.test(String(el.getAttribute('aria-label') || ''))) {
        return { hasNextPage: true, nextLabel: label || 'Next' };
      }
    }
    return { hasNextPage: false };
  }

  var rawBytes = Math.min((document.body && document.body.innerHTML ? document.body.innerHTML.length : 0), 120000);
  var roots = [];
  collectRoots(document, roots);
  var scopeRes = findScopeRoot(roots, scopeText);
  var searchRoots = scopeRes.root ? [scopeRes.root] : roots;

  var tables = [];
  var seen = [];
  for (var ri = 0; ri < searchRoots.length; ri++) {
    var rRoot = searchRoots[ri];
    if (rRoot.matches && rRoot.matches('table, [role="table"], [role="grid"]')) {
      if (seen.indexOf(rRoot) === -1 && isVisible(rRoot)) {
        seen.push(rRoot);
        tables.push(rRoot);
      }
    }
    var found = rRoot.querySelectorAll ? rRoot.querySelectorAll('table, [role="table"], [role="grid"]') : [];
    for (var fi = 0; fi < found.length; fi++) {
      var t = found[fi];
      if (seen.indexOf(t) !== -1 || !isVisible(t)) continue;
      seen.push(t);
      var parsed = t.tagName === 'TABLE' ? extractHtmlTable(t) : extractAriaTable(t);
      if (parsed.headers.length > 0 || parsed.rows.length > 0) {
        tables.push({ el: t, data: parsed });
      }
    }
  }

  if (tables.length === 0) {
    return {
      tableIndex: 0,
      tableCount: 0,
      headers: [],
      rows: [],
      totalRows: 0,
      rowOffset: rowOffset,
      rowLimit: rowLimit,
      hasMoreRows: false,
      pagination: { hasNextPage: false },
      scopeMatched: scopeRes.matched,
      rawBytes: rawBytes
    };
  }

  var safeIdx = tableIndex < tables.length ? tableIndex : 0;
  var picked = tables[safeIdx];
  var targetEl = picked.el || picked;
  var data = picked.data || (targetEl.tagName === 'TABLE' ? extractHtmlTable(targetEl) : extractAriaTable(targetEl));
  var totalRows = data.rows.length;
  var sliced = data.rows.slice(rowOffset, rowOffset + rowLimit);
  var hasMoreRows = rowOffset + sliced.length < totalRows;
  var pagination = findPagination(targetEl, targetEl.ownerDocument || document);

  return {
    tableIndex: safeIdx,
    tableCount: tables.length,
    caption: data.caption || undefined,
    headers: data.headers,
    rows: sliced,
    totalRows: totalRows,
    rowOffset: rowOffset,
    rowLimit: rowLimit,
    hasMoreRows: hasMoreRows,
    nextRowOffset: hasMoreRows ? (rowOffset + sliced.length) : undefined,
    pagination: pagination,
    scopeMatched: scopeRes.matched,
    rawBytes: rawBytes
  };
})`;

// Pure ES5 script to click the active table's next-page pagination control
export const TABLE_NEXT_PAGE_SCRIPT = `(function(scopeText) {
  function norm(str) {
    return String(str || '').replace(/\\s+/g, ' ').trim();
  }
  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')) return false;
    var rect = el.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1;
  }
  var root = document;
  var needle = String(scopeText || '').trim();
  if (needle) {
    try {
      var byCss = document.querySelector(needle);
      if (byCss) root = byCss;
    } catch (e) {}
  }
  var candidates = root.querySelectorAll('button, a, [role="button"], li.ant-pagination-next, .btn-next');
  var nextRe = /^(next|next page|下一页|下页|后一页|>|»|›)$/i;
  for (var i = 0; i < candidates.length; i++) {
    var el = candidates[i];
    if (!isVisible(el)) continue;
    var disabled = el.disabled || el.getAttribute('aria-disabled') === 'true' || /(?:^|\\s)(?:disabled|ant-pagination-disabled|is-disabled)(?:\\s|$)/i.test(el.className || '');
    if (disabled) continue;
    var label = norm(el.innerText || el.textContent || el.getAttribute('aria-label') || el.getAttribute('title'));
    var cls = String(el.className || '');
    if (nextRe.test(label) || /pagination-next|btn-next|next-page/i.test(cls) || /next page|下一页/i.test(String(el.getAttribute('aria-label') || ''))) {
      el.click();
      return { clicked: true, label: label || 'Next' };
    }
  }
  return { clicked: false };
})`;

function escapeCell(val: string): string {
  return val.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

export function formatCompactTableMarkdown(data: ExtractedTableData): string {
  if (data.tableCount === 0) {
    return '[No visible table found on current page]';
  }
  const lines: string[] = [];
  const metaParts = [
    `Table ${data.tableIndex + 1}/${data.tableCount}`,
    data.caption ? `"${data.caption}"` : '',
    `rows ${data.totalRows === 0 ? 0 : data.rowOffset + 1}-${data.rowOffset + data.rows.length} of ${data.totalRows}`,
    data.hasMoreRows ? `nextRowOffset=${data.nextRowOffset}` : '',
    data.pagination.hasNextPage ? `nextPageAvailable="${data.pagination.nextLabel ?? 'Next'}"` : '',
  ].filter(Boolean);
  lines.push(`# ${metaParts.join(' | ')}`);

  const colCount = Math.max(
    data.headers.length,
    ...data.rows.map((r) => r.length),
    0
  );
  if (colCount === 0) {
    lines.push('(empty table)');
    return lines.join('\n');
  }

  const headers =
    data.headers.length > 0
      ? data.headers.map(escapeCell)
      : Array.from({ length: colCount }, (_, i) => `Col ${i + 1}`);
  while (headers.length < colCount) headers.push(`Col ${headers.length + 1}`);

  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  for (const row of data.rows) {
    const padded = Array.from({ length: colCount }, (_, i) => escapeCell(row[i] ?? ''));
    lines.push(`| ${padded.join(' | ')} |`);
  }
  return lines.join('\n');
}

export async function extractStructuredTable(
  page: Page,
  options: {
    scope?: string;
    tableIndex?: number;
    rowOffset?: number;
    rowLimit?: number;
    nextPage?: boolean;
  }
): Promise<ExtractedTableData> {
  let pagedToNext = false;
  if (options.nextPage) {
    const clickRes = (await page
      .evaluate(`(${TABLE_NEXT_PAGE_SCRIPT})(${JSON.stringify(options.scope ?? '')})`)
      .catch(() => ({ clicked: false }))) as { clicked?: boolean };
    if (clickRes && clickRes.clicked) {
      pagedToNext = true;
      await page.waitForTimeout(450).catch(() => {});
    }
  }
  const raw = (await page.evaluate(
    `(${TABLE_EXTRACT_SCRIPT})(${JSON.stringify({
      scope: options.scope ?? '',
      tableIndex: options.tableIndex ?? 0,
      rowOffset: pagedToNext ? 0 : (options.rowOffset ?? 0),
      rowLimit: options.rowLimit ?? 50,
    })})`
  )) as ExtractedTableData;
  return {
    ...raw,
    ...(pagedToNext ? { pagedToNext: true } : {}),
  };
}
