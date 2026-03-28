import Link from "next/link";
import { NewsletterBlock } from "@/components/home/NewsletterBlock";
import { TrendingNowSlider } from "@/components/home/TrendingNowSlider";
import { ProductCard } from "@/components/catalog/ProductCard";
import type { ProductCardData } from "@/components/catalog/ProductCard";
import { API_URL } from "@/lib/config";
import { STITCH } from "@/lib/media";
import { STITCH_PHOTO } from "@/lib/stitch-photos";
import { serverT } from "@/lib/i18n/server";

async function featured(locale: string): Promise<ProductCardData[]> {
  try {
    const qFeatured = new URLSearchParams({
      limit: "8",
      featured: "true",
      sort: "sort_order",
      locale,
    });
    let res = await fetch(`${API_URL}/products?${qFeatured}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    let data = (await res.json()) as { items?: ProductCardData[] };
    if (!data.items?.length) {
      const qFallback = new URLSearchParams({ limit: "8", sort: "name_asc", locale });
      res = await fetch(`${API_URL}/products?${qFallback}`, {
        next: { revalidate: 60 },
      });
      if (!res.ok) return [];
      data = (await res.json()) as { items?: ProductCardData[] };
    }
    return data.items ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = serverT(locale);
  const products = await featured(locale);

  return (
    <div className="bg-[color:var(--background)]">
      <header className="relative flex min-h-[min(100dvh,56rem)] items-center overflow-hidden px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        <div className="absolute top-0 right-0 -z-10 h-full w-1/3 rounded-l-[10rem] bg-[color:var(--surface-container-low)]" />
        <div className="relative z-10 mx-auto grid w-full max-w-screen-2xl grid-cols-12 items-center gap-8">
          <div className="order-2 col-span-12 flex flex-col gap-8 lg:order-1 lg:col-span-6">
            <h1 className="font-serif text-5xl leading-[1.1] tracking-tight text-[color:var(--primary)] md:text-7xl lg:text-8xl">
              {t("home.heroTitle1")} <br />
              <span className="font-normal italic">{t("home.heroTitle2")}</span>
            </h1>
            <p className="max-w-md font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)] md:text-xl">
              {t("home.heroSub")}
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-4">
              <Link
                href={`/${locale}/catalog`}
                className="inline-flex rounded-full bg-[linear-gradient(to_bottom_right,var(--primary),var(--primary-container))] px-8 py-4 font-medium tracking-wide text-[color:var(--on-primary)] shadow-lg shadow-[color:var(--primary)]/10 transition-all hover:shadow-xl hover:shadow-[color:var(--primary)]/20 active:scale-95"
              >
                {t("home.shopCollection")}
              </Link>
              <Link
                href={`/${locale}/catalog?q=care`}
                className="px-4 py-4 font-semibold text-[color:var(--secondary)] underline-offset-8 transition-all decoration-[color:var(--secondary)]/30 hover:underline"
              >
                {t("home.exploreCare")}
              </Link>
            </div>
          </div>
          <div className="relative order-1 col-span-12 lg:order-2 lg:col-span-6">
            <div className="relative aspect-[4/5] w-full rotate-1 overflow-hidden rounded-[3rem] shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={STITCH.heroEditorial}
                alt={t("home.heroImgAlt")}
                className="h-full w-full scale-110 object-cover transition-transform duration-[2000ms] hover:scale-100"
              />
            </div>
            <div className="absolute -bottom-8 -left-4 hidden w-56 rounded-lg bg-[color:var(--surface-container-low)] p-6 shadow-sm md:-bottom-12 md:-left-12 md:block md:w-64 md:p-8">
              <div className="flex flex-col gap-4">
                <span className="font-sans text-xs uppercase tracking-[0.2em] text-[color:var(--tertiary)]">
                  {t("home.cardEyebrow")}
                </span>
                <h3 className="font-serif text-2xl text-[color:var(--primary)]">{t("home.cardTitle")}</h3>
                <p className="text-sm italic leading-relaxed text-[color:var(--on-surface-muted)]">
                  &ldquo;{t("home.cardQuote")}&rdquo;
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-bold text-[color:var(--primary)]">{t("home.cardPrice")}</span>
                  <span className="material-symbols-outlined text-[color:var(--secondary)]" aria-hidden>
                    arrow_forward
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="bg-[color:var(--background)] px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-screen-2xl">
          <div className="mb-12 flex flex-col items-end justify-between gap-4 md:mb-16 md:flex-row">
            <div className="flex flex-col gap-2">
              <span className="font-sans text-sm uppercase tracking-widest text-[color:var(--tertiary)]">
                {t("home.seasonalEyebrow")}
              </span>
              <h2 className="font-serif text-4xl text-[color:var(--primary)] sm:text-5xl">
                {t("home.seasonalTitle")}
              </h2>
            </div>
            <Link
              href={`/${locale}/catalog`}
              className="flex items-center gap-2 pb-2 font-medium text-[color:var(--secondary)] transition-colors hover:text-[color:var(--primary)]"
            >
              {t("home.viewCuration")}{" "}
              <span className="material-symbols-outlined text-sm" aria-hidden>
                north_east
              </span>
            </Link>
          </div>
          <div className="grid h-auto grid-cols-1 gap-8 md:h-[800px] md:grid-cols-4 md:grid-rows-2">
            <div className="group overflow-hidden rounded-lg bg-[color:var(--surface-lowest)] md:col-span-2 md:row-span-2">
              <div className="relative h-full min-h-[280px] md:min-h-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STITCH_PHOTO.bentoFicus}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-10 left-10 text-white">
                  <span className="mb-2 block text-xs uppercase tracking-widest">{t("home.bentoPremium")}</span>
                  <h3 className="font-serif text-3xl">{t("home.bentoFicusTitle")}</h3>
                </div>
              </div>
            </div>
            <div className="relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-lg bg-[color:var(--surface-container-low)] p-8 text-center sm:p-12 md:col-span-2">
              <div className="relative z-10">
                <h3 className="font-serif text-3xl text-[color:var(--primary)]">{t("home.bentoCeramicsTitle")}</h3>
                <p className="mx-auto mt-4 max-w-xs font-sans text-[color:var(--on-surface-muted)]">
                  {t("home.bentoCeramicsBody")}
                </p>
                <Link
                  href={`/${locale}/catalog`}
                  className="mt-6 inline-block rounded-full bg-[color:var(--primary)] px-8 py-3 text-sm font-medium text-white"
                >
                  {t("home.explorePottery")}
                </Link>
              </div>
              <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[color:var(--secondary-container)]/30 blur-3xl" />
            </div>
            <div className="overflow-hidden rounded-lg bg-[color:var(--surface-lowest)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={STITCH_PHOTO.bentoSucculent}
                alt={t("home.bentoSucculentAlt")}
                className="h-full min-h-[200px] w-full object-cover transition-transform duration-700 hover:scale-110 md:min-h-0"
              />
            </div>
            <div className="flex flex-col justify-end gap-4 rounded-lg bg-[color:var(--primary)] p-8 text-[color:var(--on-primary)]">
              <span className="material-symbols-outlined text-4xl text-[color:var(--secondary-container)]" aria-hidden>
                local_florist
              </span>
              <h4 className="font-serif text-xl">{t("home.giftTitle")}</h4>
              <p className="font-sans text-sm opacity-80">{t("home.giftBody")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[color:var(--surface-container-low)] px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-screen-2xl">
          <h2 className="mb-12 text-center font-serif text-3xl text-[color:var(--primary)] sm:mb-16 sm:text-4xl">
            {t("home.browseByEnv")}
          </h2>
          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            <Link href={`/${locale}/catalog?category=succulents`} className="group cursor-pointer">
              <div className="relative mb-6 aspect-[3/4] overflow-hidden rounded-[3rem]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STITCH_PHOTO.categorySucculents}
                  alt={t("home.catSucculentsTitle")}
                  className="h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-[color:var(--primary)]/10 transition-colors duration-500 group-hover:bg-transparent" />
              </div>
              <h3 className="text-center font-serif text-2xl text-[color:var(--primary)] transition-all group-hover:italic">
                {t("home.catSucculentsTitle")}
              </h3>
              <p className="mt-2 text-center font-sans text-sm text-[color:var(--on-surface-muted)]">
                {t("home.catSucculentsSub")}
              </p>
            </Link>
            <Link href={`/${locale}/catalog?category=foliage`} className="group cursor-pointer">
              <div className="relative mb-6 aspect-[3/4] overflow-hidden rounded-[1rem] rounded-tr-[5rem] rounded-bl-[5rem] shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STITCH_PHOTO.categoryIndoorTrees}
                  alt={t("home.catTreesTitle")}
                  className="h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-[color:var(--primary)]/10 transition-colors duration-500 group-hover:bg-transparent" />
              </div>
              <h3 className="text-center font-serif text-2xl text-[color:var(--primary)] transition-all group-hover:italic">
                {t("home.catTreesTitle")}
              </h3>
              <p className="mt-2 text-center font-sans text-sm text-[color:var(--on-surface-muted)]">
                {t("home.catTreesSub")}
              </p>
            </Link>
            <Link href={`/${locale}/catalog`} className="group cursor-pointer">
              <div className="relative mb-6 aspect-[3/4] overflow-hidden rounded-[3rem]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STITCH_PHOTO.categoryFlowering}
                  alt={t("home.catFloweringTitle")}
                  className="h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-[color:var(--primary)]/10 transition-colors duration-500 group-hover:bg-transparent" />
              </div>
              <h3 className="text-center font-serif text-2xl text-[color:var(--primary)] transition-all group-hover:italic">
                {t("home.catFloweringTitle")}
              </h3>
              <p className="mt-2 text-center font-sans text-sm text-[color:var(--on-surface-muted)]">
                {t("home.catFloweringSub")}
              </p>
            </Link>
          </div>
        </div>
      </section>

      <TrendingNowSlider
        title={t("home.trendingTitle")}
        ariaLeft={t("home.scrollLeft")}
        ariaRight={t("home.scrollRight")}
      >
        {products.length > 0
          ? products.slice(0, 4).map((p) => (
              <div key={p._id} className="min-w-[280px] max-w-[320px] shrink-0 snap-start">
                <ProductCard product={p} locale={locale} />
              </div>
            ))
          : (
              <>
                <TrendingDesignCard
                  href={`/${locale}/catalog`}
                  img={STITCH_PHOTO.trendingZZ}
                  title={t("home.trend1Title")}
                  price={t("home.trend1Price")}
                  tag={t("home.trend1Tag")}
                />
                <TrendingDesignCard
                  href={`/${locale}/product/snake-plant`}
                  img={STITCH_PHOTO.trendingSnake}
                  title={t("home.trend2Title")}
                  price={t("home.trend2Price")}
                  tag={t("home.trend2Tag")}
                />
                <TrendingDesignCard
                  href={`/${locale}/catalog`}
                  img={STITCH_PHOTO.trendingPothos}
                  title={t("home.trend3Title")}
                  price={t("home.trend3Price")}
                  tag={t("home.trend3Tag")}
                />
                <TrendingDesignCard
                  href={`/${locale}/product/pink-princess-philodendron`}
                  img={STITCH_PHOTO.trendingPhilodendron}
                  title={t("home.trend4Title")}
                  price={t("home.trend4Price")}
                  tag={t("home.trend4Tag")}
                />
              </>
            )}
      </TrendingNowSlider>

      <NewsletterBlock />

      <section className="bg-[color:var(--surface-container-low)] px-4 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto grid max-w-screen-2xl gap-8 overflow-hidden rounded-3xl bg-[color:var(--surface-lowest)] lg:grid-cols-2 lg:gap-0">
          <div className="px-6 py-12 sm:px-12 sm:py-16">
            <h2 className="max-w-xl font-serif text-2xl text-[color:var(--primary)] sm:text-3xl">
              {t("home.editorialCareTitle")}
            </h2>
            <p className="mt-4 max-w-2xl text-[color:var(--on-surface-muted)]">{t("home.editorialCareBody")}</p>
          </div>
          <div className="min-h-[220px] bg-[color:var(--surface-container-low)] lg:min-h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STITCH.productDetail}
              alt=""
              className="h-full w-full object-cover object-left-top"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function TrendingDesignCard({
  href,
  img,
  title,
  price,
  tag,
}: {
  href: string;
  img: string;
  title: string;
  price: string;
  tag: string;
}) {
  return (
    <div className="min-w-[280px] max-w-[320px] shrink-0 snap-start">
      <Link href={href} className="group block">
        <div className="relative mb-4 rounded-lg bg-[color:var(--surface-lowest)] p-4 transition-transform group-hover:-translate-y-2">
          <div className="relative mb-4 aspect-square overflow-hidden rounded-lg bg-[color:var(--surface-container-low)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt="" className="h-full w-full object-cover" />
          </div>
          <h4 className="font-serif text-lg text-[color:var(--primary)]">{title}</h4>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-bold text-[color:var(--tertiary)]">{price}</span>
            <span className="font-sans text-xs text-[color:var(--on-surface-muted)]">{tag}</span>
          </div>
          <span className="absolute top-8 right-8 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[color:var(--primary)] opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
            <span className="material-symbols-outlined text-xl">add</span>
          </span>
        </div>
      </Link>
    </div>
  );
}
