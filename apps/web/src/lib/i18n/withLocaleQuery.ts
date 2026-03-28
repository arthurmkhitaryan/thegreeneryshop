/** Append `locale` query param for localized API responses */
export function withLocaleQuery(path: string, locale: string): string {
  if (path.includes("locale=")) return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}locale=${encodeURIComponent(locale)}`;
}
