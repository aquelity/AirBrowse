import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { hasExistingDesktopShortcut } from '../ui/desktop.js';

const execFileAsync = promisify(execFile);

export const DEFAULT_PACKAGE_NAME = '@aquelity/airbrowse';
const CACHE_TTL_MS = 30 * 60 * 1000;

export type PackageManager = 'pnpm' | 'npm';

export function detectPackageManager(scriptPath?: string): PackageManager {
  const candidates = scriptPath !== undefined
    ? [scriptPath]
    : [
        process.argv[1],
        (() => {
          try {
            return fileURLToPath(import.meta.url);
          } catch {
            return '';
          }
        })(),
      ];

  for (const p of candidates) {
    if (!p || !p.trim()) continue;
    const normalized = p.replace(/\\/g, '/').toLowerCase();
    if (
      normalized.includes('/pnpm/') ||
      normalized.includes('/.pnpm/') ||
      normalized.includes('/pnpm-global/')
    ) {
      return 'pnpm';
    }
  }
  return 'npm';
}

export function getUpgradeCommand(
  packageName: string = DEFAULT_PACKAGE_NAME,
  pm: PackageManager = detectPackageManager()
): string {
  return pm === 'pnpm'
    ? `pnpm add -g ${packageName}@latest`
    : `npm install -g ${packageName}@latest`;
}

export interface UpdateCheckResult {
  packageName: string;
  currentVersion: string;
  latestVersion: string | null;
  hasUpdate: boolean;
  status: 'update_available' | 'up_to_date' | 'unavailable';
  checkedAt: string;
  upgradeCommand: string;
  error?: string;
}

export interface UpgradeExecutionResult {
  ok: boolean;
  packageName: string;
  command: string;
  output?: string;
  error?: string;
}

interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
}

function parseSemver(raw: string): ParsedSemver | null {
  const cleaned = raw.trim().replace(/^v/i, '');
  const match = cleaned.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

/**
 * Compares two semver strings.
 * Returns 1 if `latest > current`, -1 if `latest < current`, 0 if equal or unparseable.
 */
export function compareSemver(current: string, latest: string): number {
  const a = parseSemver(current);
  const b = parseSemver(latest);
  if (!a || !b) return 0;

  if (b.major !== a.major) return b.major > a.major ? 1 : -1;
  if (b.minor !== a.minor) return b.minor > a.minor ? 1 : -1;
  if (b.patch !== a.patch) return b.patch > a.patch ? 1 : -1;

  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
  if (a.prerelease.length > 0 && b.prerelease.length === 0) return 1;
  if (a.prerelease.length === 0 && b.prerelease.length > 0) return -1;

  const len = Math.max(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    const segA = a.prerelease[i];
    const segB = b.prerelease[i];
    if (segA === undefined) return 1;
    if (segB === undefined) return -1;
    if (segA === segB) continue;
    const numA = /^\d+$/.test(segA) ? Number(segA) : null;
    const numB = /^\d+$/.test(segB) ? Number(segB) : null;
    if (numA !== null && numB !== null) return numB > numA ? 1 : -1;
    if (numA !== null && numB === null) return 1;
    if (numA === null && numB !== null) return -1;
    return segB > segA ? 1 : -1;
  }
  return 0;
}

interface CacheEntry {
  expiresAt: number;
  result: UpdateCheckResult;
}

const checkCache = new Map<string, CacheEntry>();

export function clearUpdateCache(): void {
  checkCache.clear();
}

export async function checkForUpdates(options: {
  currentVersion: string;
  packageName?: string;
  packageManager?: PackageManager;
  force?: boolean;
  fetchImpl?: typeof fetch;
  now?: number;
}): Promise<UpdateCheckResult> {
  const packageName = options.packageName ?? DEFAULT_PACKAGE_NAME;
  const currentVersion = options.currentVersion.trim() || '0.1.0';
  const pm = options.packageManager ?? detectPackageManager();
  const upgradeCommand = getUpgradeCommand(packageName, pm);
  const now = options.now ?? Date.now();
  const cacheKey = `${packageName}@${currentVersion}`;

  if (!options.force) {
    const cached = checkCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.result;
    }
  }

  const fetchFn = options.fetchImpl ?? fetch;
  const url = `https://registry.npmjs.org/${encodeURIComponent(packageName)}/latest`;
  const checkedAt = new Date(now).toISOString();

  try {
    const res = await fetchFn(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      const result: UpdateCheckResult = {
        packageName,
        currentVersion,
        latestVersion: null,
        hasUpdate: false,
        status: 'unavailable',
        checkedAt,
        upgradeCommand,
        error: res.status === 404 ? 'Package not published on npm registry yet' : `Registry returned HTTP ${res.status}`,
      };
      checkCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, result });
      return result;
    }

    const data = (await res.json()) as { version?: unknown };
    const latestVersion = typeof data?.version === 'string' && data.version.trim() ? data.version.trim() : null;
    if (!latestVersion) {
      const result: UpdateCheckResult = {
        packageName,
        currentVersion,
        latestVersion: null,
        hasUpdate: false,
        status: 'unavailable',
        checkedAt,
        upgradeCommand,
        error: 'Registry response missing version field',
      };
      checkCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, result });
      return result;
    }

    const hasUpdate = compareSemver(currentVersion, latestVersion) > 0;
    const result: UpdateCheckResult = {
      packageName,
      currentVersion,
      latestVersion,
      hasUpdate,
      status: hasUpdate ? 'update_available' : 'up_to_date',
      checkedAt,
      upgradeCommand,
    };
    checkCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, result });
    return result;
  } catch (err) {
    const result: UpdateCheckResult = {
      packageName,
      currentVersion,
      latestVersion: null,
      hasUpdate: false,
      status: 'unavailable',
      checkedAt,
      upgradeCommand,
      error: err instanceof Error ? err.message : String(err),
    };
    checkCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, result });
    return result;
  }
}

export type ExecFileLike = (
  file: string,
  args: readonly string[],
  options: {
    timeout?: number;
    maxBuffer?: number;
    windowsHide?: boolean;
    shell?: boolean;
  }
) => Promise<{ stdout: string; stderr: string }>;

export async function runGlobalUpgrade(options?: {
  packageName?: string;
  platform?: NodeJS.Platform;
  packageManager?: PackageManager;
  execFileImpl?: ExecFileLike;
  hasDesktopShortcut?: (opts?: { platform?: NodeJS.Platform }) => boolean;
}): Promise<UpgradeExecutionResult> {
  const packageName = options?.packageName ?? DEFAULT_PACKAGE_NAME;
  const platform = options?.platform ?? process.platform;
  const pm = options?.packageManager ?? detectPackageManager();
  const isWin = platform === 'win32';
  const bin = pm === 'pnpm' ? (isWin ? 'pnpm.cmd' : 'pnpm') : (isWin ? 'npm.cmd' : 'npm');
  const args = pm === 'pnpm' ? ['add', '-g', `${packageName}@latest`] : ['install', '-g', `${packageName}@latest`];
  const command = getUpgradeCommand(packageName, pm);
  const runExec: ExecFileLike = options?.execFileImpl ?? (execFileAsync as unknown as ExecFileLike);
  const checkShortcut = options?.hasDesktopShortcut ?? hasExistingDesktopShortcut;

  try {
    const { stdout, stderr } = await runExec(bin, args, {
      timeout: 90_000,
      maxBuffer: 2 * 1024 * 1024,
      windowsHide: true,
      shell: isWin,
    });
    clearUpdateCache();
    const cliBin = isWin ? 'airbrowse.cmd' : 'airbrowse';
    try {
      if (checkShortcut({ platform })) {
        await runExec(cliBin, ['start', '--no-open'], {
          timeout: 15_000,
          maxBuffer: 512 * 1024,
          windowsHide: true,
          shell: isWin,
        });
      }
    } catch {
      // Best-effort shortcut refresh; never fail an already-succeeded upgrade
    }
    try {
      await runExec(cliBin, ['bridge-daemon', '--restart'], {
        timeout: 10_000,
        maxBuffer: 512 * 1024,
        windowsHide: true,
        shell: isWin,
      });
    } catch {
      // Best-effort background bridge handoff; never fail an already-succeeded upgrade
    }
    const combined = [stdout, stderr].filter(Boolean).join('\n').trim();
    return {
      ok: true,
      packageName,
      command,
      output: combined.slice(-600),
    };
  } catch (err) {
    const e = err as { message?: string; stderr?: string; stdout?: string };
    const detail = (e.stderr || e.message || String(err)).trim().slice(-400);
    return {
      ok: false,
      packageName,
      command,
      error: detail,
    };
  }
}
