import en from "./messages/en.json";
import ru from "./messages/ru.json";
import hy from "./messages/hy.json";
import type { Locale } from "./config";
import { parseLocale } from "./config";

const map: Record<Locale, Record<string, unknown>> = { en, ru, hy };

function lookup(obj: Record<string, unknown>, path: string[]): string {
  let cur: unknown = obj;
  for (const p of path) {
    if (cur === null || typeof cur !== "object") return path.join(".");
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === "string" ? cur : path.join(".");
}

/** Server Components: translations without provider */
export function serverT(locale: string | undefined) {
  const l = parseLocale(locale);
  const messages = map[l] ?? map.en;
  return (key: string) => lookup(messages, key.split("."));
}
