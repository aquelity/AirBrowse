import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  TelemetryEvent,
  TelemetryImportMode,
  TelemetryImportResult,
} from './types.js';

export function extractSafeDomain(rawUrl?: string, recordDomain = true): string | undefined {
  if (!recordDomain || !rawUrl) {
    return undefined;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.hostname;
    }
    return parsed.protocol.replace(/:$/, '');
  } catch {
    return undefined;
  }
}

export function getEventFingerprint(event: TelemetryEvent): string {
  return [
    event.ts,
    event.tool,
    event.domain ?? '',
    event.status,
    event.stepsExecuted,
    event.rawSnapshotBytes,
    event.returnedBytes,
    event.latencyMs,
  ].join('|');
}

function isFiniteNonNeg(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

function stripUnsafeChars(s: string, maxLen: number): string {
  return s.replace(/[<>"'\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

function sanitizeTelemetryEvent(value: unknown): TelemetryEvent | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const ev = value as Record<string, unknown>;
  if (
    typeof ev.ts !== 'string' ||
    ev.ts.length === 0 ||
    ev.ts.length > 64 ||
    Number.isNaN(Date.parse(ev.ts)) ||
    (ev.tool !== 'browser_act' && ev.tool !== 'browser_run_steps' && ev.tool !== 'browser_read') ||
    typeof ev.status !== 'string' ||
    ev.status.length === 0 ||
    ev.status.length > 64 ||
    !isFiniteNonNeg(ev.stepsExecuted) ||
    !isFiniteNonNeg(ev.savedMainModelTurns) ||
    !isFiniteNonNeg(ev.deterministicSteps) ||
    !isFiniteNonNeg(ev.rawSnapshotBytes) ||
    !isFiniteNonNeg(ev.returnedBytes) ||
    !isFiniteNonNeg(ev.decisionCalls) ||
    !isFiniteNonNeg(ev.decisionInputTokens) ||
    !isFiniteNonNeg(ev.estimatedCostUsd) ||
    !isFiniteNonNeg(ev.latencyMs) ||
    (ev.provider !== 'google' && ev.provider !== 'system-one' && ev.provider !== 'none') ||
    typeof ev.model !== 'string' ||
    ev.model.length === 0 ||
    ev.model.length > 128
  ) {
    return null;
  }
  const cleanStatus = stripUnsafeChars(ev.status, 64);
  const cleanModel = stripUnsafeChars(ev.model, 128);
  if (!cleanStatus || !cleanModel) return null;

  const clean: TelemetryEvent = {
    ts: ev.ts,
    tool: ev.tool,
    status: cleanStatus,
    stepsExecuted: ev.stepsExecuted,
    savedMainModelTurns: ev.savedMainModelTurns,
    deterministicSteps: ev.deterministicSteps,
    rawSnapshotBytes: ev.rawSnapshotBytes,
    returnedBytes: ev.returnedBytes,
    provider: ev.provider,
    model: cleanModel,
    decisionCalls: ev.decisionCalls,
    decisionInputTokens: ev.decisionInputTokens,
    estimatedCostUsd: ev.estimatedCostUsd,
    latencyMs: ev.latencyMs,
  };
  if (typeof ev.id === 'string' && ev.id.length > 0 && ev.id.length <= 128) {
    const cleanId = stripUnsafeChars(ev.id, 128);
    if (cleanId) clean.id = cleanId;
  }
  if (typeof ev.domain === 'string' && ev.domain.length > 0 && ev.domain.length <= 253) {
    const cleanDomain = stripUnsafeChars(ev.domain, 253);
    if (cleanDomain) clean.domain = cleanDomain;
  }
  if (isFiniteNonNeg(ev.distilledTokens)) {
    clean.distilledTokens = ev.distilledTokens;
  }
  return clean;
}

export function parseTelemetryJsonl(raw: string): {
  events: TelemetryEvent[];
  invalidLineCount: number;
} {
  const events: TelemetryEvent[] = [];
  let invalidLineCount = 0;
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const sanitized = sanitizeTelemetryEvent(parsed);
      if (sanitized) {
        events.push(sanitized);
      } else {
        invalidLineCount += 1;
      }
    } catch {
      invalidLineCount += 1;
    }
  }
  return { events, invalidLineCount };
}

function writeTelemetryEventsAtomic(metricsPath: string, events: TelemetryEvent[]): void {
  fs.mkdirSync(path.dirname(metricsPath), { recursive: true });
  const content = events.map((ev) => JSON.stringify(ev)).join('\n') + (events.length > 0 ? '\n' : '');
  const tmpPath = `${metricsPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, { encoding: 'utf-8' });
  fs.renameSync(tmpPath, metricsPath);
}

export function appendTelemetryEvent(metricsPath: string, event: TelemetryEvent): void {
  try {
    fs.mkdirSync(path.dirname(metricsPath), { recursive: true });
    const withId: TelemetryEvent = event.id
      ? event
      : { id: crypto.randomUUID(), ...event };
    fs.appendFileSync(metricsPath, JSON.stringify(withId) + '\n', { encoding: 'utf-8' });
  } catch {
    // Telemetry write failure must never break core browser execution
  }
}

export function readTelemetryEvents(metricsPath: string): TelemetryEvent[] {
  if (!fs.existsSync(metricsPath)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(metricsPath, 'utf-8');
    return parseTelemetryJsonl(raw).events;
  } catch {
    return [];
  }
}

export function exportTelemetryJsonl(metricsPath: string): string {
  const events = readTelemetryEvents(metricsPath);
  return events.map((ev) => JSON.stringify(ev)).join('\n') + (events.length > 0 ? '\n' : '');
}

export function importTelemetryEvents(
  metricsPath: string,
  rawJsonl: string,
  mode: TelemetryImportMode
): TelemetryImportResult {
  const { events: incoming, invalidLineCount } = parseTelemetryJsonl(rawJsonl);
  if (incoming.length === 0) {
    throw new Error('No valid AirBrowse telemetry events found in the imported file');
  }

  const sortByTs = (list: TelemetryEvent[]): TelemetryEvent[] =>
    list.slice().sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));

  if (mode === 'replace') {
    let backupPath: string | undefined;
    if (fs.existsSync(metricsPath)) {
      const existingRaw = fs.readFileSync(metricsPath, 'utf-8').trim();
      if (existingRaw.length > 0) {
        backupPath = `${metricsPath}.bak`;
        fs.copyFileSync(metricsPath, backupPath);
      }
    }
    const seenIds = new Set<string>();
    const seenFps = new Set<string>();
    const deduped: TelemetryEvent[] = [];
    let skippedDuplicateCount = 0;

    for (const ev of incoming) {
      const fp = getEventFingerprint(ev);
      if ((ev.id && seenIds.has(ev.id)) || seenFps.has(fp)) {
        skippedDuplicateCount += 1;
        continue;
      }
      if (ev.id) seenIds.add(ev.id);
      seenFps.add(fp);
      deduped.push(ev);
    }

    const finalEvents = sortByTs(deduped);
    writeTelemetryEventsAtomic(metricsPath, finalEvents);
    return {
      mode: 'replace',
      importedCount: finalEvents.length,
      skippedDuplicateCount,
      invalidLineCount,
      totalCount: finalEvents.length,
      backupPath,
    };
  }

  // Append & deduplicate mode
  const existing = readTelemetryEvents(metricsPath);
  const seenIds = new Set<string>();
  const seenFps = new Set<string>();
  for (const ev of existing) {
    if (ev.id) seenIds.add(ev.id);
    seenFps.add(getEventFingerprint(ev));
  }

  const added: TelemetryEvent[] = [];
  let skippedDuplicateCount = 0;
  for (const ev of incoming) {
    const fp = getEventFingerprint(ev);
    if ((ev.id && seenIds.has(ev.id)) || seenFps.has(fp)) {
      skippedDuplicateCount += 1;
      continue;
    }
    if (ev.id) seenIds.add(ev.id);
    seenFps.add(fp);
    added.push(ev);
  }

  const merged = sortByTs([...existing, ...added]);
  writeTelemetryEventsAtomic(metricsPath, merged);
  return {
    mode: 'append',
    importedCount: added.length,
    skippedDuplicateCount,
    invalidLineCount,
    totalCount: merged.length,
  };
}

export function resetTelemetryEvents(metricsPath: string): void {
  if (fs.existsSync(metricsPath)) {
    fs.unlinkSync(metricsPath);
  }
}

export function estimateDecisionCostUsd(
  provider: 'google' | 'system-one' | 'none',
  inputTokens: number
): number {
  if (inputTokens <= 0 || provider === 'none') {
    return 0;
  }
  // Public reference pricing: Gemini Decision 1 $0.10 / 1M input, JEV $0.042 / 1M input
  const ratePerMillion = provider === 'google' ? 0.1 : 0.042;
  return Number(((inputTokens / 1_000_000) * ratePerMillion).toFixed(6));
}
