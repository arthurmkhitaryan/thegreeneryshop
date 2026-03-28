"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import type { Locale } from "./config";
import en from "./messages/en.json";
import ru from "./messages/ru.json";
import hy from "./messages/hy.json";

const catalogs: Record<Locale, Record<string, unknown>> = { en, ru, hy };

type I18nCtx = {
  locale: Locale;
  t: (key: string) => string;
};

const Ctx = createContext<I18nCtx | null>(null);

function lookup(obj: Record<string, unknown>, path: string[]): string {
  let cur: unknown = obj;
  for (const p of path) {
    if (cur === null || typeof cur !== "object") return path.join(".");
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === "string" ? cur : path.join(".");
}

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = useCallback(
    (key: string) => {
      const cat = catalogs[locale] ?? catalogs.en;
      return lookup(cat, key.split("."));
    },
    [locale],
  );

  const value = useMemo(() => ({ locale, t }), [locale, t]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n outside I18nProvider");
  return c;
}
