export const LOCALES = ["en", "ru", "hy"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(s: string | undefined): s is Locale {
  return s === "en" || s === "ru" || s === "hy";
}

export function parseLocale(s: string | undefined): Locale {
  return isLocale(s) ? s : DEFAULT_LOCALE;
}
