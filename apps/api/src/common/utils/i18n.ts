export const LOCALES = ['en', 'ru', 'hy'] as const;
export type AppLocale = (typeof LOCALES)[number];

export function isLocale(s: string | undefined): s is AppLocale {
  return s === 'en' || s === 'ru' || s === 'hy';
}

export function parseLocale(s: string | undefined, fallback: AppLocale = 'en'): AppLocale {
  return isLocale(s) ? s : fallback;
}

export type I18nRecord = { en: string; ru: string; hy: string };

export function emptyI18n(): I18nRecord {
  return { en: '', ru: '', hy: '' };
}

/** Normalize DB value: legacy plain string or nested { en, ru, hy } */
export function normalizeI18n(val: unknown): I18nRecord {
  if (val && typeof val === 'object' && val !== null && 'en' in val) {
    const o = val as Record<string, unknown>;
    return {
      en: typeof o.en === 'string' ? o.en : '',
      ru: typeof o.ru === 'string' ? o.ru : '',
      hy: typeof o.hy === 'string' ? o.hy : '',
    };
  }
  if (typeof val === 'string') {
    return { en: val, ru: '', hy: '' };
  }
  return emptyI18n();
}

/** Pick text for locale with fallback chain */
export function pickI18n(obj: unknown, locale: AppLocale): string {
  const n = normalizeI18n(obj);
  const primary: Record<AppLocale, AppLocale[]> = {
    en: ['en', 'ru', 'hy'],
    ru: ['ru', 'en', 'hy'],
    hy: ['hy', 'en', 'ru'],
  };
  for (const l of primary[locale]) {
    const v = n[l]?.trim();
    if (v) return v;
  }
  return '';
}

/** Persist DTO → stored i18n object */
export function dtoToI18n(d: { en: string; ru?: string; hy?: string }): I18nRecord {
  return {
    en: (d.en ?? '').trim(),
    ru: (d.ru ?? '').trim(),
    hy: (d.hy ?? '').trim(),
  };
}
