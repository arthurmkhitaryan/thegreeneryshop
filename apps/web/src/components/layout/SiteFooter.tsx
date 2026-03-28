"use client";

import { LocaleLink } from "@/lib/i18n/LocaleLink";
import { useI18n } from "@/lib/i18n/provider";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="mt-20 w-full border-t border-[color:var(--outline-variant)]/10 bg-[color:var(--surface-container-low)]">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-col items-start gap-8 px-4 py-16 sm:px-8 lg:flex-row lg:justify-between lg:px-12">
        <div className="flex max-w-sm flex-col gap-6">
          <LocaleLink href="/" className="font-serif text-lg text-[color:var(--primary)]">
            {t("brand")}
          </LocaleLink>
          <p className="font-sans text-sm leading-relaxed tracking-wide text-[color:var(--on-surface-muted)]">
            {t("footer.tagline")}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-12 md:grid-cols-3">
          <div className="flex flex-col gap-4">
            <h5 className="text-sm font-bold uppercase tracking-widest text-[color:var(--primary)]">
              {t("footer.shop")}
            </h5>
            <div className="flex flex-col gap-2 font-sans text-sm text-[color:var(--on-surface-muted)]">
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/catalog">
                {t("footer.allPlants")}
              </LocaleLink>
              <LocaleLink
                className="transition-all hover:text-[color:var(--primary)]"
                href="/catalog?category=succulents"
              >
                {t("footer.accessories")}
              </LocaleLink>
              <LocaleLink
                className="transition-all hover:text-[color:var(--primary)]"
                href="/catalog?category=rare-finds"
              >
                {t("footer.rareFinds")}
              </LocaleLink>
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/checkout">
                {t("footer.giftCards")}
              </LocaleLink>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <h5 className="text-sm font-bold uppercase tracking-widest text-[color:var(--primary)]">
              {t("footer.support")}
            </h5>
            <div className="flex flex-col gap-2 font-sans text-sm text-[color:var(--on-surface-muted)]">
              <span className="cursor-default">{t("footer.shipping")}</span>
              <span className="cursor-default">{t("footer.wholesale")}</span>
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/about">
                {t("footer.aboutUs")}
              </LocaleLink>
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/contact">
                {t("footer.contactUs")}
              </LocaleLink>
              <span className="cursor-default">{t("footer.privacy")}</span>
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
            <h5 className="text-sm font-bold uppercase tracking-widest text-[color:var(--primary)]">
              {t("footer.account")}
            </h5>
            <div className="flex flex-col gap-2 font-sans text-sm text-[color:var(--on-surface-muted)]">
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/profile">
                {t("nav.account")}
              </LocaleLink>
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/cart">
                {t("nav.cart")}
              </LocaleLink>
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/orders">
                {t("nav.orders")}
              </LocaleLink>
              <LocaleLink className="transition-all hover:text-[color:var(--primary)]" href="/wishlist">
                {t("nav.wishlist")}
              </LocaleLink>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-screen-2xl border-t border-[color:var(--outline-variant)]/10 px-4 py-8 text-center font-sans text-xs tracking-wide text-[color:var(--outline)] sm:px-8 md:text-left lg:px-12">
        © {new Date().getFullYear()} {t("footer.copyright")}
      </div>
    </footer>
  );
}
