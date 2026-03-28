import Link from "next/link";
import { ProductCard } from "@/components/catalog/ProductCard";
import type { ProductCardData } from "@/components/catalog/ProductCard";
import { API_URL } from "@/lib/config";
import { serverT } from "@/lib/i18n/server";
import { STITCH } from "@/lib/media";

type Search = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function CatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Search>;
}) {
  const { locale } = await params;
  const t = serverT(locale);
  const sp = await searchParams;
  const q = new URLSearchParams();
  const page = first(sp.page) ?? "1";
  const limit = first(sp.limit) ?? "12";
  const sort = first(sp.sort);
  const category = first(sp.category);
  const search = first(sp.q);
  q.set("page", page);
  q.set("limit", limit);
  q.set("locale", locale);
  if (sort) q.set("sort", sort);
  if (category) q.set("category", category);
  if (search) q.set("q", search);

  let productsRes: Response;
  let categoriesRes: Response;
  try {
    [productsRes, categoriesRes] = await Promise.all([
      fetch(`${API_URL}/products?${q}`, { next: { revalidate: 30 } }),
      fetch(
        `${API_URL}/categories?locale=${encodeURIComponent(locale)}`,
        { next: { revalidate: 300 } },
      ),
    ]);
  } catch {
    return (
      <div className="mx-auto max-w-screen-2xl px-4 py-10 sm:px-8 lg:px-12">
        <h1 className="font-headline text-3xl text-[color:var(--primary)]">{t("catalog.title")}</h1>
        <p className="mt-4 text-[color:var(--on-surface-muted)]">
          {t("catalog.apiUnreachable")}{" "}
          <code className="rounded bg-[color:var(--surface-container-low)] px-1">{t("catalog.envHint")}</code>.
        </p>
      </div>
    );
  }

  const data = productsRes.ok
    ? ((await productsRes.json()) as {
        items: ProductCardData[];
        totalPages: number;
        page: number;
      })
    : { items: [], totalPages: 1, page: 1 };

  const categories = categoriesRes.ok
    ? ((await categoriesRes.json()) as { slug: string; name: string }[])
    : [];

  const activeCat = category ? categories.find((c) => c.slug === category) : undefined;

  const buildLink = (extra: Record<string, string>) => {
    const n = new URLSearchParams(q);
    Object.entries(extra).forEach(([k, v]) => {
      if (v) n.set(k, v);
      else n.delete(k);
    });
    return `/${locale}/catalog?${n}`;
  };

  const title = activeCat
    ? t("catalog.collectionTitle").replace("{name}", activeCat.name)
    : t("catalog.allPlantsTitle");
  const subtitle = activeCat
    ? t("catalog.collectionSubtitle").replace("{name}", activeCat.name.toLowerCase())
    : t("catalog.allPlantsSubtitle");

  return (
    <div className="mx-auto flex max-w-screen-2xl flex-col gap-10 px-4 pb-20 pt-4 sm:px-8 lg:flex-row lg:gap-12 lg:px-12">
      {/* Sidebar — Stitch catalog-web */}
      <aside className="hidden w-64 shrink-0 space-y-12 lg:block">
        <div>
          <h3 className="mb-6 font-headline text-xl text-[color:var(--primary)] italic">
            {t("catalog.shopByCategory")}
          </h3>
          <ul className="space-y-4">
            <li>
              <Link
                href={`/${locale}/catalog`}
                className={`flex items-center gap-3 transition-colors ${
                  !category
                    ? "text-[color:var(--secondary)]"
                    : "text-[color:var(--on-surface-muted)] hover:text-[color:var(--primary)]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${!category ? "bg-[color:var(--secondary-container)]" : "bg-transparent"}`}
                />
                <span>{t("catalog.all")}</span>
              </Link>
            </li>
            {categories.map((c) => {
              const sel = category === c.slug;
              return (
                <li key={c.slug}>
                  <Link
                    href={buildLink({ category: c.slug, page: "1" })}
                    className={`flex items-center gap-3 transition-colors ${
                      sel
                        ? "text-[color:var(--secondary)]"
                        : "text-[color:var(--on-surface-muted)] hover:text-[color:var(--primary)]"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${sel ? "bg-[color:var(--secondary-container)]" : "bg-transparent"}`}
                    />
                    <span>{c.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-lg bg-[color:var(--surface-container-low)] p-6">
          <h3 className="mb-4 font-headline text-lg text-[color:var(--primary)]">{t("catalog.plantSize")}</h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                t("catalog.sizeSmall"),
                t("catalog.sizeMedium"),
                t("catalog.sizeLarge"),
              ] as const
            ).map((sz, i) => (
              <span
                key={sz}
                className={`cursor-default rounded-full px-4 py-2 text-sm ${
                  i === 0
                    ? "bg-[color:var(--primary)] text-[color:var(--on-primary)]"
                    : "cursor-pointer bg-[color:var(--secondary-container)] text-[color:var(--on-secondary-container)] transition-colors hover:bg-[color:var(--surface-container-highest)]"
                }`}
              >
                {sz}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-headline text-lg text-[color:var(--primary)]">{t("catalog.difficulty")}</h3>
          <div className="space-y-3">
            <label className="group flex cursor-pointer items-center gap-3">
              <div className="h-5 w-5 rounded-sm border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] transition-colors group-hover:bg-[color:var(--surface-container-highest)]" />
              <span className="text-sm text-[color:var(--on-surface-muted)]">{t("catalog.diffEasy")}</span>
            </label>
            <label className="group flex cursor-pointer items-center gap-3">
              <div className="flex h-5 w-5 items-center justify-center rounded-sm border border-[color:var(--primary)] bg-[color:var(--primary)]">
                <span className="material-symbols-outlined text-[14px] text-white">check</span>
              </div>
              <span className="text-sm text-[color:var(--on-surface)]">{t("catalog.diffMid")}</span>
            </label>
            <label className="group flex cursor-pointer items-center gap-3">
              <div className="h-5 w-5 rounded-sm border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] transition-colors group-hover:bg-[color:var(--surface-container-highest)]" />
              <span className="text-sm text-[color:var(--on-surface-muted)]">{t("catalog.diffHard")}</span>
            </label>
          </div>
        </div>

        <div className="pt-8">
          <div className="relative flex h-64 items-end overflow-hidden rounded-lg p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STITCH.catalogBanner}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--primary)]/80 to-transparent" />
            <div className="relative">
              <p className="mb-2 font-headline text-[color:var(--on-primary)] italic">{t("catalog.winterCare")}</p>
              <Link
                href={`/${locale}/catalog?q=journal`}
                className="text-xs tracking-widest text-[color:var(--on-primary)]/80 uppercase underline decoration-[color:var(--secondary-fixed)] transition-colors hover:text-white"
              >
                {t("catalog.readJournal")}
              </Link>
            </div>
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        <div className="mb-6 flex flex-wrap gap-3 lg:hidden">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={buildLink({ category: c.slug, page: "1" })}
              className={`rounded-full px-4 py-2 text-sm ${
                category === c.slug
                  ? "bg-[color:var(--primary)] text-[color:var(--on-primary)]"
                  : "bg-[color:var(--surface-container-low)] text-[color:var(--on-surface)]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-headline mb-2 text-4xl tracking-tight text-[color:var(--primary)]">{title}</h1>
            <p className="max-w-md text-[color:var(--on-surface-muted)]">{subtitle}</p>
          </div>
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full bg-[color:var(--surface-container-low)] px-6 py-3 text-sm text-[color:var(--on-surface)] transition-colors hover:bg-[color:var(--surface-container-high)] [&::-webkit-details-marker]:hidden">
              <span>{t("catalog.sortLabel")}</span>
              <span className="font-medium">
                {!sort
                  ? t("catalog.sortNewest")
                  : sort === "price_asc"
                    ? t("catalog.sortPriceAsc")
                    : sort === "price_desc"
                      ? t("catalog.sortPriceDesc")
                      : t("catalog.sortName")}
              </span>
              <span className="material-symbols-outlined text-sm transition-transform group-open:rotate-180">
                expand_more
              </span>
            </summary>
            <div className="absolute right-0 z-20 mt-2 min-w-[12rem] rounded-lg border border-[color:var(--outline-variant)]/10 bg-[color:var(--surface-lowest)] py-2 shadow-lg">
              <Link
                href={buildLink({ sort: "", page: "1" })}
                className="block px-4 py-2 text-sm hover:bg-[color:var(--surface-container-low)]"
              >
                {t("catalog.sortNewest")}
              </Link>
              <Link
                href={buildLink({ sort: "price_asc", page: "1" })}
                className="block px-4 py-2 text-sm hover:bg-[color:var(--surface-container-low)]"
              >
                {t("catalog.sortPriceAsc")}
              </Link>
              <Link
                href={buildLink({ sort: "price_desc", page: "1" })}
                className="block px-4 py-2 text-sm hover:bg-[color:var(--surface-container-low)]"
              >
                {t("catalog.sortPriceDesc")}
              </Link>
              <Link
                href={buildLink({ sort: "name_asc", page: "1" })}
                className="block px-4 py-2 text-sm hover:bg-[color:var(--surface-container-low)]"
              >
                {t("catalog.sortName")}
              </Link>
            </div>
          </details>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((p) => (
            <ProductCard key={p._id} product={p} locale={locale} />
          ))}
        </div>

        {data.totalPages > 1 && (
          <div className="mt-16 flex justify-center gap-4">
            {data.page > 1 && (
              <Link
                href={buildLink({ page: String(data.page - 1) })}
                className="rounded-full border border-[color:var(--outline-variant)] px-5 py-2 text-sm"
              >
                {t("catalog.previous")}
              </Link>
            )}
            {data.page < data.totalPages && (
              <Link
                href={buildLink({ page: String(data.page + 1) })}
                className="rounded-full border border-[color:var(--outline-variant)] px-5 py-2 text-sm"
              >
                {t("catalog.next")}
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
