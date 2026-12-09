import fs from 'node:fs';
import path from 'node:path';
import { getAirBrowseHome } from '../config/index.js';
import {
  LOCAL_PRODUCT_LOGOS,
  MORE_PRODUCTS_EN,
  MORE_PRODUCTS_ZH,
  type AboutProductItem,
} from './about-data.js';

export const PRODUCTS_HUB_ORIGIN = 'https://hub.danbohu.com';
export const PRODUCTS_ENDPOINT_CODE = 'airbrowse_desktop_settings';
export const PRODUCTS_REQUEST_TIMEOUT_MS = 3500;
export const PRODUCTS_SUCCESS_TTL_MS = 6 * 60 * 60 * 1000;
export const PRODUCTS_ERROR_BACKOFF_MS = 30 * 60 * 1000;

export type ProductsApiLang = 'zh' | 'en';

interface LangCacheEntry {
  etag?: string;
  items: AboutProductItem[];
  checkedAt: number;
}

interface PersistedProductsCache {
  zh?: LangCacheEntry;
  en?: LangCacheEntry;
}

export interface MoreProductsResult {
  source: 'remote' | 'cache' | 'builtin';
  items: AboutProductItem[];
}

interface RawRemoteItem {
  id?: unknown;
  code?: unknown;
  name?: unknown;
  tagline?: unknown;
  tags?: unknown;
  tag?: unknown;
  badge?: unknown;
  ctaText?: unknown;
  targetUrl?: unknown;
  logoUrl?: unknown;
  sortOrder?: unknown;
}

const retryAfterByLang = new Map<ProductsApiLang, number>();

export function clearProductsBackoff(): void {
  retryAfterByLang.clear();
}

export function normalizeProductsLang(rawLang?: string): ProductsApiLang {
  if (!rawLang) return 'en';
  return rawLang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function getBuiltinProducts(apiLang: ProductsApiLang): AboutProductItem[] {
  return apiLang === 'zh' ? MORE_PRODUCTS_ZH : MORE_PRODUCTS_EN;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function resolveSafeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') {
      return u.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveSafeLogoUrl(raw: unknown, code: string): string | undefined {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      return `${PRODUCTS_HUB_ORIGIN}${trimmed}`;
    }
    const abs = resolveSafeHttpUrl(trimmed);
    if (abs) return abs;
  }
  const normalizedCode = code.trim().toLowerCase();
  if (normalizedCode && normalizedCode in LOCAL_PRODUCT_LOGOS) {
    return LOCAL_PRODUCT_LOGOS[normalizedCode];
  }
  return undefined;
}

function sanitizeTags(rawTags: unknown, legacyTag: unknown): string[] {
  const list: string[] = [];
  const seen = new Set<string>();
  const candidates = Array.isArray(rawTags) ? rawTags : legacyTag ? [legacyTag] : [];
  for (const entry of candidates) {
    const clean = sanitizeText(entry, 24);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    list.push(clean);
    if (list.length >= 8) break;
  }
  return list;
}

function sanitizeRemoteItems(rawItems: unknown, apiLang: ProductsApiLang): AboutProductItem[] {
  if (!Array.isArray(rawItems)) return [];
  const defaultCta = apiLang === 'zh' ? '立即体验' : 'Try Now';
  const out: AboutProductItem[] = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as RawRemoteItem;
    const name = sanitizeText(item.name, 80);
    const url = resolveSafeHttpUrl(item.targetUrl);
    if (!name || !url) continue;

    const code = sanitizeText(item.code, 64) || sanitizeText(item.id, 64) || name.toLowerCase();
    const desc = sanitizeText(item.tagline, 240);
    const tags = sanitizeTags(item.tags, item.tag ?? item.badge);
    const ctaText = sanitizeText(item.ctaText, 40) || defaultCta;
    const logoUrl = resolveSafeLogoUrl(item.logoUrl, code);

    out.push({
      code,
      name,
      tags,
      desc,
      url,
      ctaText,
      ...(logoUrl ? { logoUrl } : {}),
    });
  }

  return out;
}

function readCacheFile(cachePath: string): PersistedProductsCache {
  try {
    if (!fs.existsSync(cachePath)) return {};
    const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf-8')) as PersistedProductsCache;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeCacheFile(cachePath: string, data: PersistedProductsCache): void {
  try {
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    const tmpPath = `${cachePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
    fs.renameSync(tmpPath, cachePath);
  } catch {
    // Non-fatal: cache write errors never block UI rendering
  }
}

function parseRetryAfterMs(headerVal: string | null, now: number): number {
  if (!headerVal) return PRODUCTS_ERROR_BACKOFF_MS;
  const trimmed = headerVal.trim();
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(Math.max(seconds * 1000, 60_000), 24 * 60 * 60 * 1000);
  }
  const parsedDate = Date.parse(trimmed);
  if (Number.isFinite(parsedDate) && parsedDate > now) {
    return Math.min(Math.max(parsedDate - now, 60_000), 24 * 60 * 60 * 1000);
  }
  return PRODUCTS_ERROR_BACKOFF_MS;
}

export async function fetchMoreProducts(options: {
  lang?: string;
  cachePath?: string;
  fetchImpl?: typeof fetch;
  now?: number;
  force?: boolean;
}): Promise<MoreProductsResult> {
  const apiLang = normalizeProductsLang(options.lang);
  const now = options.now ?? Date.now();
  const cachePath = options.cachePath ?? path.join(getAirBrowseHome(), 'cache', 'more-products.json');
  const cache = readCacheFile(cachePath);
  const langCache = cache[apiLang];
  const cachedItems = Array.isArray(langCache?.items) && langCache.items.length > 0 ? langCache.items : null;

  const fallback = (): MoreProductsResult =>
    cachedItems
      ? { source: 'cache', items: cachedItems }
      : { source: 'builtin', items: getBuiltinProducts(apiLang) };

  const retryUntil = retryAfterByLang.get(apiLang) ?? 0;
  if (!options.force && now < retryUntil) {
    return fallback();
  }

  if (
    !options.force &&
    cachedItems &&
    typeof langCache?.checkedAt === 'number' &&
    now - langCache.checkedAt < PRODUCTS_SUCCESS_TTL_MS
  ) {
    return { source: 'cache', items: cachedItems };
  }

  const fetchFn = options.fetchImpl ?? fetch;
  const url = `${PRODUCTS_HUB_ORIGIN}/api/products?endpoint=${encodeURIComponent(PRODUCTS_ENDPOINT_CODE)}&lang=${apiLang}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (langCache?.etag) {
    headers['If-None-Match'] = langCache.etag;
  }

  try {
    const res = await fetchFn(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(PRODUCTS_REQUEST_TIMEOUT_MS),
    });

    if (res.status === 304 && cachedItems) {
      cache[apiLang] = {
        etag: res.headers.get('etag') || langCache?.etag,
        items: cachedItems,
        checkedAt: now,
      };
      writeCacheFile(cachePath, cache);
      retryAfterByLang.delete(apiLang);
      return { source: 'cache', items: cachedItems };
    }

    if (res.status === 429) {
      const waitMs = parseRetryAfterMs(res.headers.get('retry-after'), now);
      retryAfterByLang.set(apiLang, now + waitMs);
      return fallback();
    }

    if (!res.ok) {
      retryAfterByLang.set(apiLang, now + PRODUCTS_ERROR_BACKOFF_MS);
      return fallback();
    }

    const body = (await res.json()) as { items?: unknown };
    const sanitized = sanitizeRemoteItems(body?.items, apiLang);
    if (sanitized.length === 0) {
      retryAfterByLang.set(apiLang, now + PRODUCTS_ERROR_BACKOFF_MS);
      return fallback();
    }

    cache[apiLang] = {
      etag: res.headers.get('etag') || undefined,
      items: sanitized,
      checkedAt: now,
    };
    writeCacheFile(cachePath, cache);
    retryAfterByLang.delete(apiLang);
    return { source: 'remote', items: sanitized };
  } catch {
    retryAfterByLang.set(apiLang, now + PRODUCTS_ERROR_BACKOFF_MS);
    return fallback();
  }
}
