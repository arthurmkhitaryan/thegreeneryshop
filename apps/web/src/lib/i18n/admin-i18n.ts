/** Form / API helpers for nested { en, ru, hy } fields in admin UI */

export type I18nTri = { en: string; ru: string; hy: string };

export function emptyTri(): I18nTri {
  return { en: "", ru: "", hy: "" };
}

/** Normalize Mongo legacy string or nested object from API */
export function normalizeI18n(val: unknown): I18nTri {
  if (val && typeof val === "object" && val !== null && "en" in val) {
    const o = val as Record<string, unknown>;
    return {
      en: typeof o.en === "string" ? o.en : "",
      ru: typeof o.ru === "string" ? o.ru : "",
      hy: typeof o.hy === "string" ? o.hy : "",
    };
  }
  if (typeof val === "string") {
    return { en: val, ru: "", hy: "" };
  }
  return emptyTri();
}

/** Single-line label in lists (prefer English, then ru, hy) */
export function displayI18n(val: unknown): string {
  const n = normalizeI18n(val);
  return n.en.trim() || n.ru.trim() || n.hy.trim() || "";
}

/** Body for API DTOs — omits empty ru/hy */
export function toI18nDto(t: I18nTri): { en: string; ru?: string; hy?: string } {
  const en = t.en.trim();
  const ru = t.ru.trim();
  const hy = t.hy.trim();
  return {
    en,
    ...(ru ? { ru } : {}),
    ...(hy ? { hy } : {}),
  };
}
