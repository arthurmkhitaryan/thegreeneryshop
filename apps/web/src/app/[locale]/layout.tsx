import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HtmlLang } from "@/lib/i18n/HtmlLang";
import { I18nProvider } from "@/lib/i18n/provider";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!isLocale(raw)) notFound();

  return (
    <I18nProvider locale={locale}>
      <HtmlLang locale={locale} />
      <SiteHeader />
      <main className="flex-1 pt-32">{children}</main>
      <SiteFooter />
    </I18nProvider>
  );
}
