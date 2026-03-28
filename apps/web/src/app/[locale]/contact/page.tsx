import type { Metadata } from "next";
import { STITCH_PHOTO } from "@/lib/stitch-photos";
import { serverT } from "@/lib/i18n/server";
import { ContactForm } from "./ContactForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = serverT(locale);
  return { title: t("contact.metaTitle") };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = serverT(locale);

  return (
    <div className="bg-[color:var(--background)]">
      <div className="mx-auto max-w-screen-2xl px-4 py-12 sm:px-8 lg:flex lg:gap-16 lg:px-12 lg:py-16">
        <div className="lg:w-5/12">
          <h1 className="font-serif text-4xl tracking-tight text-[color:var(--primary)] md:text-5xl">
            {t("contact.title")}
          </h1>
          <p className="mt-4 max-w-md font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)]">
            {t("contact.lead")}
          </p>

          <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-2xl lg:mt-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STITCH_PHOTO.contactStudio}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-6 font-sans text-sm text-[color:var(--on-surface-muted)]">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[color:var(--primary)]">
                {t("contact.visitTitle")}
              </h2>
              <p className="mt-2 leading-relaxed text-[color:var(--on-surface)]">
                {t("contact.addressLine1")}
                <br />
                {t("contact.addressLine2")}
                <br />
                {t("contact.addressLine3")}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[color:var(--primary)]">
                {t("contact.hoursLabel")}
              </h2>
              <p className="mt-2 text-[color:var(--on-surface)]">{t("contact.hoursValue")}</p>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[color:var(--primary)]">
                {t("contact.emailUs")}
              </h2>
              <a
                href={`mailto:${t("contact.emailValue")}`}
                className="mt-2 inline-block text-[color:var(--secondary)] underline-offset-4 hover:underline"
              >
                {t("contact.emailValue")}
              </a>
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[color:var(--primary)]">
                {t("contact.phoneLabel")}
              </h2>
              <p className="mt-2 text-[color:var(--on-surface)]">{t("contact.phoneValue")}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 lg:mt-0 lg:flex-1">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
