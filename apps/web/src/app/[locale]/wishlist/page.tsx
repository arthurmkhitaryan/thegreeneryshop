"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Protected } from "@/components/auth/Protected";
import { ProductCard, type ProductCardData } from "@/components/catalog/ProductCard";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";
import { withLocaleQuery } from "@/lib/i18n/withLocaleQuery";

type WishlistDoc = { productIds: ProductCardData[] };

export default function WishlistPage() {
  return (
    <Protected>
      <WishlistBody />
    </Protected>
  );
}

function WishlistBody() {
  const { t } = useI18n();
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : "en";
  const [products, setProducts] = useState<ProductCardData[]>([]);

  async function load() {
    const w = await apiJson<WishlistDoc>(withLocaleQuery("/wishlist", locale));
    setProducts((w.productIds as ProductCardData[]) ?? []);
  }

  useEffect(() => {
    void load().catch(() => setProducts([]));
  }, [locale]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">{t("wishlist.title")}</h1>
      {products.length === 0 ? (
        <p className="mt-6 text-[color:var(--on-surface-muted)]">
          {t("wishlist.empty")}{" "}
          <Link href={`/${locale}/catalog`} className="text-[color:var(--secondary)] underline">
            {t("wishlist.explore")}
          </Link>
        </p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
