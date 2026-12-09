import type { LangSetting, ResolvedLang } from '../config/index.js';
import { enMessages } from './en.js';
import type { I18nMessages } from './types.js';
import { zhCNMessages } from './zh-CN.js';

export type { I18nMessages } from './types.js';

export function resolveLang(
  setting: LangSetting = 'auto',
  env: NodeJS.ProcessEnv = process.env
): ResolvedLang {
  if (setting === 'zh-CN' || setting === 'en') {
    return setting;
  }

  const localeCandidates = [
    env.AIRBROWSE_LANG,
    env.SMARTBROWSE_LANG,
    env.LC_ALL,
    env.LC_MESSAGES,
    env.LANG,
    Intl.DateTimeFormat().resolvedOptions().locale,
  ];

  for (const candidate of localeCandidates) {
    if (!candidate) continue;
    const normalized = candidate.trim().toLowerCase();
    if (normalized.startsWith('zh')) {
      return 'zh-CN';
    }
    if (normalized.startsWith('en')) {
      return 'en';
    }
  }

  return 'en';
}

export function getMessages(lang: ResolvedLang): I18nMessages {
  return lang === 'zh-CN' ? zhCNMessages : enMessages;
}
