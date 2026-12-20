import type { ResolvedLang } from '../config/index.js';
import type { ReleaseNotesPayload } from '../update/release-notes.js';
import { MORE_PRODUCTS_EN, MORE_PRODUCTS_ZH } from './about-data.js';
import { buildDashboardBody } from './dashboard/body.js';
import { buildScriptBootstrap } from './dashboard/script-bootstrap.js';
import { DASHBOARD_SCRIPT_CHARTS } from './dashboard/script-dashboard.js';
import { buildScriptI18n } from './dashboard/script-i18n.js';
import { DASHBOARD_SCRIPT_REDESIGN } from './dashboard/script-redesign.js';
import { DASHBOARD_SCRIPT_SHARE_CARD } from './dashboard/script-share-card.js';
import { buildScriptViews } from './dashboard/script-views.js';
import { DASHBOARD_STYLES } from './dashboard/styles.js';

export function buildDashboardHtml(options: {
  token: string;
  initialLang: ResolvedLang;
  version: string;
  nodeVersion?: string;
  links?: { zhSite: string; enSite: string; githubOrg: string; githubRepo: string; xUrl: string };
  releaseNotes?: ReleaseNotesPayload | null;
  autoShowWhatsNew?: boolean;
}): string {
  const safeToken = JSON.stringify(options.token);
  const safeLang = JSON.stringify(options.initialLang);
  const safeVersion = options.version.replace(/[<>&"]/g, '');
  const safeNodeVersion = (options.nodeVersion || process.version).replace(/[<>&"]/g, '');
  const safeProductsJson = JSON.stringify({ 'zh-CN': MORE_PRODUCTS_ZH, en: MORE_PRODUCTS_EN });
  const safeLinksJson = JSON.stringify(
    options.links || { zhSite: '', enSite: '', githubOrg: '', githubRepo: '', xUrl: '' }
  );
  const safeReleaseNotesJson = JSON.stringify(options.releaseNotes ?? null).replace(/</g, '\\u003c');

  const head = `<!doctype html>
<html lang="${options.initialLang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AirBrowse Console</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='52 52 408 408' fill='none'%3E%3Cdefs%3E%3Cpath id='p' d='M64.5 356.4L122.5 189.6Q131 165 154.8 154.6L357.2 66.4Q381 56 372.5 80.6L314.5 247.4Q306 272 282.2 282.4L79.8 370.6Q56 381 64.5 356.4Z'/%3E%3CclipPath id='cb'%3E%3Cuse href='%23p'/%3E%3C/clipPath%3E%3CclipPath id='cf'%3E%3Cuse href='%23p' transform='translate(75 75)'/%3E%3C/clipPath%3E%3ClinearGradient id='bf' x1='60' y1='380' x2='380' y2='60' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%23111927'/%3E%3Cstop offset='100%25' stop-color='%232D405D'/%3E%3C/linearGradient%3E%3ClinearGradient id='ff' x1='131' y1='456' x2='456' y2='131' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%23059669' stop-opacity='.94'/%3E%3Cstop offset='100%25' stop-color='%2314D4A0' stop-opacity='.92'/%3E%3C/linearGradient%3E%3CradialGradient id='og' cx='250' cy='252' r='165' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%237AF7E8' stop-opacity='.9'/%3E%3Cstop offset='40%25' stop-color='%2338BDF8' stop-opacity='.56'/%3E%3Cstop offset='100%25' stop-color='%23059669' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cuse href='%23p' fill='url(%23bf)'/%3E%3Cuse href='%23p' transform='translate(75 75)' fill='url(%23ff)'/%3E%3Cg clip-path='url(%23cf)'%3E%3Cg clip-path='url(%23cb)'%3E%3Crect x='120' y='120' width='275' height='275' fill='url(%23og)'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E" />
  <style>`;

  return [
    head,
    DASHBOARD_STYLES,
    '  </style>',
    buildDashboardBody({ safeVersion }),
    '  <script>',
    buildScriptI18n({ safeToken, safeLang }),
    DASHBOARD_SCRIPT_CHARTS,
    buildScriptViews({ safeProductsJson, safeLinksJson, safeVersion, safeNodeVersion }),
    DASHBOARD_SCRIPT_SHARE_CARD,
    buildScriptBootstrap({
      safeVersion,
      safeReleaseNotesJson,
      autoShowWhatsNew: Boolean(options.autoShowWhatsNew),
    }),
    DASHBOARD_SCRIPT_REDESIGN,
    '  </script>',
    '</body>',
    '</html>',
  ].join('\n');
}
