"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ComponentProps } from "react";
import { DEFAULT_LOCALE, type Locale, isLocale } from "./config";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Prefixes shop paths with `/${locale}`; leaves `/admin` and absolute URLs unchanged. */
export function LocaleLink({ href, ...rest }: Props) {
  const params = useParams();
  const raw = params?.locale;
  const locale: Locale = typeof raw === "string" && isLocale(raw) ? raw : DEFAULT_LOCALE;

  if (href.startsWith("http") || href.startsWith("/admin")) {
    return <Link href={href} {...rest} />;
  }
  const [pathPart, query] = href.split("?");
  const path =
    pathPart === "/" || pathPart === ""
      ? `/${locale}`
      : `/${locale}${pathPart.startsWith("/") ? pathPart : `/${pathPart}`}`;
  const full = query ? `${path}?${query}` : path;
  return <Link href={full} {...rest} />;
}
