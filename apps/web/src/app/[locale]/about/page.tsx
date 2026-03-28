import type { Metadata } from "next";
import { STITCH_PHOTO } from "@/lib/stitch-photos";
import { serverT } from "@/lib/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = serverT(locale);
  return { title: t("about.metaTitle") };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = serverT(locale);

  return (
    <div className="bg-[color:var(--background)]">
      <header className="relative mx-auto max-w-screen-2xl px-4 pb-16 pt-12 sm:px-8 lg:px-12 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="font-sans text-sm uppercase tracking-[0.25em] text-[color:var(--tertiary)]">
              {t("about.heroEyebrow")}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-[color:var(--primary)] md:text-6xl">
              {t("about.heroTitle")}
            </h1>
            <p className="mt-6 max-w-xl font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)]">
              {t("about.heroLead")}
            </p>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-xl lg:aspect-[5/6]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STITCH_PHOTO.aboutHero}
              alt={t("about.heroAlt")}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </header>

      <section className="border-t border-[color:var(--outline-variant)]/10 bg-[color:var(--surface-container-low)] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-serif text-3xl text-[color:var(--primary)] sm:text-4xl">{t("about.storyTitle")}</h2>
          <p className="mt-6 font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)]">
            {t("about.storyP1")}
          </p>
          <p className="mt-4 font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)]">
            {t("about.storyP2")}
          </p>
          <p className="mt-4 font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)]">
            {t("about.storyP3")}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-screen-2xl px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
        <h2 className="text-center font-serif text-3xl text-[color:var(--primary)] sm:text-4xl">
          {t("about.valuesTitle")}
        </h2>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          <div className="rounded-2xl border border-[color:var(--outline-variant)]/15 bg-[color:var(--surface-lowest)] p-8">
            <h3 className="font-serif text-xl text-[color:var(--primary)]">{t("about.v1Title")}</h3>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[color:var(--on-surface-muted)]">
              {t("about.v1Body")}
            </p>
          </div>
          <div className="rounded-2xl border border-[color:var(--outline-variant)]/15 bg-[color:var(--surface-lowest)] p-8">
            <h3 className="font-serif text-xl text-[color:var(--primary)]">{t("about.v2Title")}</h3>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[color:var(--on-surface-muted)]">
              {t("about.v2Body")}
            </p>
          </div>
          <div className="rounded-2xl border border-[color:var(--outline-variant)]/15 bg-[color:var(--surface-lowest)] p-8">
            <h3 className="font-serif text-xl text-[color:var(--primary)]">{t("about.v3Title")}</h3>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[color:var(--on-surface-muted)]">
              {t("about.v3Body")}
            </p>
          </div>
        </div>
        <blockquote className="mx-auto mt-16 max-w-xl text-center font-serif text-xl italic text-[color:var(--primary)] md:text-2xl">
          {t("about.asideQuote")}
          <footer className="mt-4 font-sans text-sm not-italic text-[color:var(--on-surface-muted)]">
            {t("about.asideAttr")}
          </footer>
        </blockquote>
      </section>
    </div>
  );
}
