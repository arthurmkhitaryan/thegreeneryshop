import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartSection } from "./AddToCartSection";
import { ProductPurchaseDock } from "./ProductPurchaseDock";
import { API_URL } from "@/lib/config";
import { serverT } from "@/lib/i18n/server";
import { withLocaleQuery } from "@/lib/i18n/withLocaleQuery";
import { mediaUrl } from "@/lib/media";

type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  images?: string[];
  stock: number;
  category?: { name: string; slug: string };
  careLight?: string;
  careWater?: string;
  careHumidity?: string;
  careSoil?: string;
  dimensionsLabel?: string;
  potLabel?: string;
  customAttributes?: { key: string; value: string }[];
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const t = serverT(locale);
  const res = await fetch(
    withLocaleQuery(`${API_URL}/products/${encodeURIComponent(slug)}`, locale),
    { next: { revalidate: 60 } },
  );
  if (!res.ok) notFound();
  const product = (await res.json()) as Product;

  const main = mediaUrl(product.images?.[0]);
  const img2 = product.images?.[1] ? mediaUrl(product.images[1]) : main;
  const img3 = product.images?.[2] ? mediaUrl(product.images[2]) : main;

  const label = product.category?.name ?? "Specimen";

  const lightCopy =
    product.careLight?.trim() ||
    "Bright, filtered light keeps growth balanced. East-facing windows offer gentle morning warmth without harsh afternoon sun.";
  const waterCopy =
    product.careWater?.trim() ||
    "Water when the top layer of soil dries — rhythm matters more than a strict calendar.";
  const humidityCopy = product.careHumidity?.trim();
  const soilCopy =
    product.careSoil?.trim() ||
    "Well-draining mix and light feeding during the growing season support lush, resilient foliage.";
  const dimLabel = product.dimensionsLabel?.trim() || "Studio scale";
  const potCopy = product.potLabel?.trim() || "Nursery pot";
  const base = `/${locale}`;

  return (
    <div className="pb-40">
      <div className="mx-auto max-w-screen-2xl px-4 pb-20 sm:px-8 lg:px-12">
        <Link
          href={`${base}/catalog`}
          className="font-sans text-sm text-[color:var(--secondary)] hover:underline"
        >
          {t("product.back")}
        </Link>

        <div className="mt-8 grid grid-cols-1 items-start gap-16 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={main}
                alt=""
                className="h-[min(700px,70vh)] w-full rounded-xl object-cover shadow-sm"
              />
              <div className="absolute -right-4 -bottom-4 flex h-40 w-40 items-center justify-center rounded-full bg-[color:var(--secondary-container)] p-6 text-center font-headline text-sm leading-tight text-[color:var(--on-secondary-container)] italic shadow-sm md:-right-6 md:-bottom-6 md:h-48 md:w-48">
                {t("product.signatureSelection")}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img2} alt="" className="asymmetric-image-1 h-96 w-full object-cover" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img3}
                alt=""
                className="asymmetric-image-2 mt-8 h-96 w-full object-cover md:mt-12"
              />
            </div>
          </div>

          <div className="space-y-10 lg:sticky lg:top-36 lg:col-span-5">
            <div className="space-y-4">
              <span className="font-label text-sm tracking-[0.2em] text-[color:var(--secondary)] uppercase">
                {label}
              </span>
              <h1 className="font-headline text-5xl leading-tight text-[color:var(--on-surface)] md:text-6xl">
                {product.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                {product.compareAtPrice != null &&
                product.compareAtPrice > product.price ? (
                  <span className="font-sans text-xl text-[color:var(--outline)] line-through">
                    ${product.compareAtPrice.toFixed(2)}
                  </span>
                ) : null}
                <p className="font-headline text-2xl text-[color:var(--tertiary)]">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </div>

            {product.shortDescription ? (
              <p className="font-sans text-lg italic text-[color:var(--secondary)]">{product.shortDescription}</p>
            ) : null}

            <p className="max-w-prose font-sans text-lg leading-relaxed text-[color:var(--on-surface-muted)]">
              {product.description ?? ""}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-4 rounded-lg bg-[color:var(--surface-container-low)] p-6">
                <span className="material-symbols-outlined text-3xl text-[color:var(--primary)]">
                  straighten
                </span>
                <div>
                  <p className="font-label text-xs tracking-widest text-[color:var(--outline)] uppercase">
                    {t("product.height")}
                  </p>
                  <p className="font-medium">{dimLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg bg-[color:var(--surface-container-low)] p-6">
                <span className="material-symbols-outlined text-3xl text-[color:var(--primary)]">
                  filter_vintage
                </span>
                <div>
                  <p className="font-label text-xs tracking-widest text-[color:var(--outline)] uppercase">
                    {t("product.pot")}
                  </p>
                  <p className="font-medium">{potCopy}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-6">
              <details
                className="overflow-hidden rounded-lg bg-[color:var(--surface-lowest)] transition-all duration-300"
                open
              >
                <summary className="flex cursor-pointer list-none items-center justify-between p-6">
                  <div className="flex items-center gap-4">
                    <span className="material-symbols-outlined text-[color:var(--secondary)]">
                      light_mode
                    </span>
                    <h3 className="font-headline text-xl text-[color:var(--primary)]">{t("product.light")}</h3>
                  </div>
                  <span className="material-symbols-outlined group-open:rotate-180">expand_more</span>
                </summary>
                <div className="px-6 pb-8 leading-relaxed text-[color:var(--on-surface-muted)]">{lightCopy}</div>
              </details>
              <details className="overflow-hidden rounded-lg bg-[color:var(--surface-lowest)] transition-all duration-300">
                <summary className="flex cursor-pointer list-none items-center justify-between p-6">
                  <div className="flex items-center gap-4">
                    <span className="material-symbols-outlined text-[color:var(--secondary)]">
                      water_drop
                    </span>
                    <h3 className="font-headline text-xl text-[color:var(--primary)]">{t("product.hydration")}</h3>
                  </div>
                  <span className="material-symbols-outlined">expand_more</span>
                </summary>
                <div className="px-6 pb-8 leading-relaxed text-[color:var(--on-surface-muted)]">{waterCopy}</div>
              </details>
              {humidityCopy ? (
                <details className="overflow-hidden rounded-lg bg-[color:var(--surface-lowest)] transition-all duration-300">
                  <summary className="flex cursor-pointer list-none items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <span className="material-symbols-outlined text-[color:var(--secondary)]">humidity_mid</span>
                      <h3 className="font-headline text-xl text-[color:var(--primary)]">{t("product.humidity")}</h3>
                    </div>
                    <span className="material-symbols-outlined">expand_more</span>
                  </summary>
                  <div className="px-6 pb-8 leading-relaxed text-[color:var(--on-surface-muted)]">
                    {humidityCopy}
                  </div>
                </details>
              ) : null}
              <details className="overflow-hidden rounded-lg bg-[color:var(--surface-lowest)] transition-all duration-300">
                <summary className="flex cursor-pointer list-none items-center justify-between p-6">
                  <div className="flex items-center gap-4">
                    <span className="material-symbols-outlined text-[color:var(--secondary)]">eco</span>
                    <h3 className="font-headline text-xl text-[color:var(--primary)]">{t("product.soil")}</h3>
                  </div>
                  <span className="material-symbols-outlined">expand_more</span>
                </summary>
                <div className="px-6 pb-8 leading-relaxed text-[color:var(--on-surface-muted)]">{soilCopy}</div>
              </details>
            </div>

            {product.customAttributes && product.customAttributes.length > 0 ? (
              <dl className="space-y-2 rounded-lg border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-lowest)] p-4 text-sm">
                {product.customAttributes.map((row, i) => (
                  <div key={i} className="flex flex-wrap gap-2">
                    <dt className="font-medium text-[color:var(--primary)]">{row.key}</dt>
                    <dd className="text-[color:var(--on-surface-muted)]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <p className="text-sm text-[color:var(--on-surface-muted)]">
              {product.stock > 0
                ? `${product.stock} ${t("product.inStock")}`
                : t("product.outOfStock")}
            </p>

            <AddToCartSection productId={product._id} disabled={product.stock < 1} variant="wishlistOnly" />
          </div>
        </div>

        <section className="relative mt-32 overflow-hidden rounded-xl bg-[color:var(--surface-container-low)] p-10 md:p-16">
          <div className="pointer-events-none absolute top-0 right-0 opacity-10">
            <span className="material-symbols-outlined text-[300px] text-[color:var(--primary)]">park</span>
          </div>
          <div className="relative z-10 max-w-3xl">
            <h2 className="font-headline mb-6 text-4xl text-[color:var(--primary)] italic">{t("product.cultivating")}</h2>
            <p className="font-sans text-xl leading-relaxed text-[color:var(--on-surface-muted)]">
              {t("product.cultivatingBody")}
            </p>
          </div>
        </section>
      </div>

      <ProductPurchaseDock
        productId={product._id}
        name={product.name}
        price={product.price}
        disabled={product.stock < 1}
      />
    </div>
  );
}
