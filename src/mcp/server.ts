import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { BrowserSessionManager } from '../browser/manager.js';
import { loadConfig } from '../config/index.js';
import { SmartBrowseRunner } from '../runner/index.js';

function readPackageVersion(): string {
  try {
    const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf-8')) as {
      version?: string;
    };
    if (pkg.version) return pkg.version;
  } catch {
    // Fallback when package.json cannot be read
  }
  return '0.2.0';
}

const actionEnum = z.enum(['click', 'fill', 'select', 'check', 'press', 'scroll', 'upload', 'wait']);

const waitForEnum = z
  .enum(['enabled', 'text_visible', 'text_hidden', 'url_contains', 'modal_closed', 'ms'])
  .optional();

const expectationSchema = z
  .object({
    kind: z.enum(['text_visible', 'url_contains', 'element_visible']),
    value: z.string().min(1),
  })
  .optional();

const stepSchema = z.object({
  action: actionEnum,
  intent: z.string().optional(),
  selector: z.string().optional(),
  value: z.string().optional(),
  key: z.string().optional(),
  scope: z.string().optional(),
  files: z.array(z.string().min(1)).max(20).optional(),
  waitFor: waitForEnum,
  timeoutMs: z.number().int().positive().optional(),
  dryRun: z.boolean().optional(),
  expect: expectationSchema,
  onDialog: z.enum(['accept', 'dismiss']).optional(),
  dialogText: z.string().optional(),
  followNewTab: z.boolean().optional(),
});

export function assertAllowedNavigationUrl(rawUrl: string): void {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  const protocol = parsed.protocol.toLowerCase();
  if (protocol === 'http:' || protocol === 'https:') {
    return;
  }
  const allowFile = process.env.AIRBROWSE_ALLOW_FILE_URL === 'true' || process.env.AIRBROWSE_ALLOW_FILE_URL === '1';
  if (protocol === 'file:' && allowFile) {
    return;
  }
  throw new Error(
    `Blocked URL protocol "${protocol}". Only http:// and https:// are allowed by default` +
      (protocol === 'file:' ? ' (set AIRBROWSE_ALLOW_FILE_URL=1 to allow local file:// URLs).' : '.')
  );
}

function formatJsonResult(payload: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(payload),
      },
    ],
  };
}

export function createSmartBrowseMcpServer() {
  const server = new McpServer({
    name: 'airbrowse',
    version: readPackageVersion(),
  });

  const sessions = new BrowserSessionManager();
  const runner = new SmartBrowseRunner(sessions);

  server.tool(
    'browser_open',
    'Open a URL or switch/reuse a browser page. Optionally specify browser ("chrome"|"msedge"|"chromium"|"auto") or cdpUrl when the user asks for a specific browser. Returns compact metadata only (no full page snapshot).',
    {
      url: z.string().min(1),
      pageId: z.string().optional(),
      newTab: z.boolean().optional(),
      waitUntil: z.enum(['load', 'domcontentloaded', 'networkidle']).optional(),
      browser: z.enum(['auto', 'chrome', 'msedge', 'chromium']).optional(),
      cdpUrl: z.string().min(1).optional(),
    },
    async (args) => {
      assertAllowedNavigationUrl(args.url);
      const config = loadConfig();
      const opened = await sessions.openPage(config, args);
      return formatJsonResult(opened);
    }
  );

  server.tool(
    'browser_act',
    'Execute a single browser action (click, fill, select, check, press, scroll, upload, wait) by semantic intent or exact selector. Supports local file upload (files), bounded wait (waitFor), and optional expect verification for submit/save outcomes.',
    {
      pageId: z.string().optional(),
      action: actionEnum,
      intent: z.string().optional(),
      selector: z.string().optional(),
      value: z.string().optional(),
      key: z.string().optional(),
      scope: z.string().optional(),
      files: z.array(z.string().min(1)).max(20).optional(),
      waitFor: waitForEnum,
      timeoutMs: z.number().int().positive().optional(),
      dryRun: z.boolean().optional(),
      expect: expectationSchema,
      onDialog: z.enum(['accept', 'dismiss']).optional(),
      dialogText: z.string().optional(),
      followNewTab: z.boolean().optional(),
    },
    async (args) => {
      const config = loadConfig();
      const { pageId, ...step } = args;
      const { result, metrics } = await runner.executeSingleStep(config, pageId, step);
      return formatJsonResult({ ...result, metrics });
    }
  );

  server.tool(
    'browser_run_steps',
    'Execute a bounded multi-step browser sequence (including fill, click, upload, wait) in one MCP turn. Pass expect on submit/save steps to verify business outcomes; stops immediately on ambiguity, stale target, or verification failure.',
    {
      pageId: z.string().optional(),
      steps: z.array(stepSchema).min(1).max(25),
      maxSteps: z.number().int().min(1).max(25).optional(),
      maxDecisionCalls: z.number().int().min(1).max(50).optional(),
      timeoutMs: z.number().int().min(3000).max(120000).optional(),
    },
    async (args) => {
      const config = loadConfig();
      const result = await runner.runSteps(config, args);
      return formatJsonResult(result);
    }
  );

  server.tool(
    'browser_read',
    'Read bounded text, form fields (mode="form" returns field values, limits, errors & button states with passwords masked), structured tables with incremental row slicing & pagination (mode="table" with optional tableIndex, rowOffset, rowLimit, nextPage), structured content, diagnostic elements, or an on-demand compressed JPEG screenshot (mode="screenshot", optional CSS scope for cropped element capture). scope accepts a CSS selector (e.g. #importPreview, table, canvas) or section text (maxBytes defaults to 4000, capped at 16000 for text modes).',
    {
      pageId: z.string().optional(),
      mode: z.enum(['text', 'structured', 'diagnostic', 'form', 'table', 'screenshot']).default('text'),
      scope: z.string().optional(),
      maxBytes: z.number().int().positive().optional(),
      tableIndex: z.number().int().min(0).optional(),
      rowOffset: z.number().int().min(0).optional(),
      rowLimit: z.number().int().min(1).max(200).optional(),
      nextPage: z.boolean().optional(),
      fullPage: z.boolean().optional(),
      quality: z.number().int().min(30).max(95).optional(),
    },
    async (args) => {
      const config = loadConfig();
      const clampedMaxBytes =
        typeof args.maxBytes === 'number'
          ? Math.min(16000, Math.max(256, args.maxBytes))
          : undefined;
      const result = await runner.readPage(config, {
        ...args,
        maxBytes: clampedMaxBytes,
      });
      if (result.imageBase64 && result.imageMimeType) {
        const { imageBase64, imageMimeType, ...meta } = result;
        return {
          content: [
            {
              type: 'image' as const,
              data: imageBase64,
              mimeType: imageMimeType,
            },
            {
              type: 'text' as const,
              text: JSON.stringify(meta),
            },
          ],
        };
      }
      return formatJsonResult(result);
    }
  );

  server.tool(
    'browser_session',
    'Manage browser tabs and session state (list, select, close, reset, status). Use reset to clear a stale browser connection.',
    {
      action: z.enum(['list', 'select', 'close', 'reset', 'status']),
      pageId: z.string().optional(),
    },
    async (args) => {
      if (args.action === 'list' || args.action === 'status') {
        const config = loadConfig();
        const info = await sessions.listPages(config);
        return formatJsonResult(info);
      }
      if (args.action === 'select') {
        if (!args.pageId) {
          return formatJsonResult({ error: 'pageId is required for select' });
        }
        const config = loadConfig();
        const resolvedPageId = await sessions.resolvePageId(config, args.pageId);
        const selected = sessions.selectPage(resolvedPageId ?? args.pageId);
        return formatJsonResult({ status: 'selected', page: selected });
      }
      if (args.action === 'reset') {
        await sessions.closeSession();
        return formatJsonResult({ status: 'session_reset' });
      }
      if (args.action === 'close') {
        if (args.pageId) {
          const config = loadConfig();
          const resolvedPageId = await sessions.resolvePageId(config, args.pageId);
          await sessions.closePage(resolvedPageId ?? args.pageId);
          return formatJsonResult({ status: 'closed', pageId: resolvedPageId ?? args.pageId });
        }
        await sessions.closeSession();
        return formatJsonResult({ status: 'session_closed' });
      }
      return formatJsonResult({ error: 'Unsupported session action' });
    }
  );

  return { server, sessions };
}

export async function startStdioMcpServer(): Promise<void> {
  const { server, sessions } = createSmartBrowseMcpServer();
  const transport = new StdioServerTransport();

  let cleaningUp = false;
  const cleanup = async () => {
    if (cleaningUp) return;
    cleaningUp = true;
    const forceExitTimer = setTimeout(() => process.exit(0), 3000);
    forceExitTimer.unref();
    await sessions.closeSession({ isProcessExit: true }).catch(() => {});
    process.exit(0);
  };
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('SIGHUP', cleanup);
  process.stdin.on('end', cleanup);
  process.stdin.on('close', cleanup);

  await server.connect(transport);
  // Warm up local extension bridge (127.0.0.1:19384) immediately on MCP startup
  // so Chrome Companion Extension connects even before the first browser tool call.
  void sessions.warmUpExtensionBridge(loadConfig()).catch(() => {});
}
