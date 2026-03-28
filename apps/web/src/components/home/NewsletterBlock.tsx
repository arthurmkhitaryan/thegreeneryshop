"use client";

import { useI18n } from "@/lib/i18n/provider";

export function NewsletterBlock() {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden bg-[color:var(--primary)] px-4 py-24 sm:px-8 lg:px-12 lg:py-32">
      <div className="relative z-10 mx-auto max-w-screen-md text-center">
        <span className="mb-4 block font-sans text-sm uppercase tracking-[0.3em] text-[color:var(--on-primary-container)]">
          {t("newsletter.eyebrow")}
        </span>
        <h2 className="mb-8 font-serif text-4xl text-white sm:text-5xl">{t("newsletter.title")}</h2>
        <p className="mx-auto mb-12 max-w-lg text-lg leading-relaxed text-white/70">{t("newsletter.body")}</p>
        <form
          className="mx-auto flex max-w-md flex-col gap-4 md:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <label htmlFor="newsletter-email" className="sr-only">
            {t("newsletter.emailLabel")}
          </label>
          <input
            id="newsletter-email"
            type="email"
            placeholder={t("newsletter.placeholder")}
            className="min-w-0 flex-1 rounded-full border-none bg-white/10 px-8 py-4 text-white placeholder:text-white/40 transition-all focus:ring-2 focus:ring-[color:var(--secondary-fixed)] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[color:var(--secondary-fixed)] px-10 py-4 font-bold text-[color:var(--on-secondary-fixed)] transition-transform hover:scale-105 active:scale-95"
          >
            {t("newsletter.submit")}
          </button>
        </form>
      </div>
      <div className="pointer-events-none absolute -bottom-20 -left-20 scale-150 opacity-20">
        <span className="material-symbols-outlined text-[30rem] text-[color:var(--on-primary-container)]">
          psychiatry
        </span>
      </div>
      <div className="pointer-events-none absolute -top-20 -right-20 scale-150 opacity-20">
        <span className="material-symbols-outlined text-[20rem] text-[color:var(--on-primary-container)]">
          nature
        </span>
      </div>
    </section>
  );
}
