"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IconPerson, IconSearch, IconShoppingBag } from "@/components/icons/StitchIcons";
import { LOCALES, type Locale, isLocale, parseLocale } from "@/lib/i18n/config";
import { LocaleLink } from "@/lib/i18n/LocaleLink";
import { useI18n } from "@/lib/i18n/provider";
import { useAuthStore } from "@/stores/useAuthStore";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t } = useI18n();
  const { user, logout, loading } = useAuthStore();

  const base = `/${locale}`;

  const navItems: { href: string; labelKey: string }[] = [
    { href: "/catalog", labelKey: "nav.collections" },
    { href: "/catalog?q=care", labelKey: "nav.careGuides" },
    { href: "/orders", labelKey: "nav.journal" },
    { href: "/about", labelKey: "nav.about" },
  ];

  function switchLocale(next: Locale) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length && isLocale(segments[0])) {
      segments[0] = next;
    } else {
      segments.unshift(next);
    }
    router.push("/" + segments.join("/"));
  }

  return (
    <header className="fixed top-0 z-50 w-full border-b border-[color:var(--outline-variant)]/10 bg-[color:var(--background)]/85 shadow-sm backdrop-blur-[20px]">
      <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between gap-4 px-4 py-6 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-8 lg:gap-12">
          <LocaleLink
            href="/"
            className="font-serif text-lg italic tracking-tight text-[color:var(--primary)] sm:text-2xl"
          >
            {t("brand")}
          </LocaleLink>
          <nav className="hidden items-center gap-8 font-sans text-sm tracking-wide text-[color:var(--on-surface-muted)] md:flex">
            {navItems.map((item, i) => {
              const pathOnly = item.href.split("?")[0];
              const activeCollections =
                pathOnly === "/catalog" &&
                i === 0 &&
                (pathname === `${base}/catalog` || pathname === `${base}`);
              const activeOrders =
                pathOnly === "/orders" && pathname.startsWith(`${base}/orders`);
              const activeAbout = pathOnly === "/about" && pathname === `${base}/about`;
              const active = activeCollections || activeOrders || activeAbout;
              return (
                <LocaleLink
                  key={item.labelKey + item.href + i}
                  href={item.href}
                  className={
                    active
                      ? "border-b border-[color:var(--primary)] pb-1 text-[color:var(--primary)] transition-colors duration-300"
                      : "transition-colors duration-300 hover:text-[color:var(--primary)]"
                  }
                >
                  {t(item.labelKey)}
                </LocaleLink>
              );
            })}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className={
                  pathname.startsWith("/admin")
                    ? "border-b border-[color:var(--tertiary)] pb-1 text-[color:var(--tertiary)]"
                    : "hover:text-[color:var(--tertiary)]"
                }
              >
                {t("nav.admin")}
              </Link>
            )}
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-[color:var(--primary)] sm:gap-4">
          <label className="hidden items-center gap-1 sm:flex">
            <span className="sr-only">{t("lang.label")}</span>
            <select
              value={locale}
              onChange={(e) => switchLocale(parseLocale(e.target.value))}
              className="rounded-md border border-[color:var(--outline-variant)]/30 bg-[color:var(--surface-lowest)] px-2 py-1 text-xs text-[color:var(--on-surface)]"
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>
                  {t(`lang.${l}`)}
                </option>
              ))}
            </select>
          </label>
          <LocaleLink
            href="/catalog"
            className="flex scale-100 items-center justify-center transition-transform active:scale-95"
            aria-label={t("nav.searchPlants")}
          >
            <IconSearch className="h-6 w-6" />
          </LocaleLink>
          <LocaleLink
            href="/cart"
            className="flex scale-100 items-center justify-center transition-transform active:scale-95"
            aria-label={t("nav.shoppingBag")}
          >
            <IconShoppingBag className="h-6 w-6" />
          </LocaleLink>
          <LocaleLink
            href={user ? "/profile" : "/auth/login"}
            className="flex scale-100 items-center justify-center transition-transform active:scale-95"
            aria-label={user ? t("nav.account") : t("nav.logIn")}
          >
            <IconPerson className="h-6 w-6" />
          </LocaleLink>
          {!loading && user ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="hidden rounded-full border border-[color:var(--outline-variant)]/40 px-3 py-1.5 text-xs text-[color:var(--on-surface)] transition hover:bg-[color:var(--surface-container-low)] sm:inline"
            >
              {t("nav.logout")}
            </button>
          ) : (
            !loading && (
              <LocaleLink
                href="/auth/register"
                className="hidden rounded-full bg-[linear-gradient(135deg,var(--primary)_0%,var(--primary-container)_100%)] px-4 py-2 text-xs font-semibold text-[color:var(--on-primary)] shadow-sm sm:inline"
              >
                {t("nav.join")}
              </LocaleLink>
            )
          )}
        </div>
      </div>
      <nav className="flex gap-4 overflow-x-auto border-t border-[color:var(--surface-container-low)] bg-[color:var(--background)]/90 px-4 py-2 md:hidden">
        <LocaleLink
          href="/catalog"
          className="whitespace-nowrap text-xs font-medium text-[color:var(--on-surface-muted)]"
        >
          {t("nav.plants")}
        </LocaleLink>
        <LocaleLink
          href="/wishlist"
          className="whitespace-nowrap text-xs font-medium text-[color:var(--on-surface-muted)]"
        >
          {t("nav.wishlist")}
        </LocaleLink>
        <LocaleLink href="/cart" className="whitespace-nowrap text-xs font-medium text-[color:var(--on-surface-muted)]">
          {t("nav.cart")}
        </LocaleLink>
        <LocaleLink
          href="/orders"
          className="whitespace-nowrap text-xs font-medium text-[color:var(--on-surface-muted)]"
        >
          {t("nav.orders")}
        </LocaleLink>
        <LocaleLink
          href="/about"
          className="whitespace-nowrap text-xs font-medium text-[color:var(--on-surface-muted)]"
        >
          {t("nav.about")}
        </LocaleLink>
        <LocaleLink
          href="/contact"
          className="whitespace-nowrap text-xs font-medium text-[color:var(--on-surface-muted)]"
        >
          {t("nav.contact")}
        </LocaleLink>
      </nav>
    </header>
  );
}
