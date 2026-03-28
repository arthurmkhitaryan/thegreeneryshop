"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconAdd, IconRemove, IconShoppingCart } from "@/components/icons/StitchIcons";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";
import { withLocaleQuery } from "@/lib/i18n/withLocaleQuery";
import { useAuthStore } from "@/stores/useAuthStore";

/** Fixed bottom bar — Stitch `product-web.html` sticky “Add to Collection” */
export function ProductPurchaseDock({
  productId,
  name,
  price,
  disabled,
}: {
  productId: string;
  name: string;
  price: number;
  disabled: boolean;
}) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);

  async function add() {
    if (!user) {
      router.push(`/${locale}/auth/login?from=` + encodeURIComponent(window.location.pathname));
      return;
    }
    setLoading(true);
    try {
      await apiJson(
        withLocaleQuery("/cart/items", locale),
        {
          method: "POST",
          body: JSON.stringify({ productId, quantity: qty }),
        },
      );
      await fetchMe();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed right-0 bottom-0 left-0 z-40 border-none bg-[color:var(--surface-lowest)]/90 px-4 py-6 shadow-[0_-10px_30px_rgba(27,28,26,0.05)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-screen-2xl flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="hidden flex-col md:flex">
          <span className="font-label text-xs tracking-widest text-[color:var(--outline)] uppercase">
            {t("product.selectedSpecimen")}
          </span>
          <span className="font-headline text-xl text-[color:var(--on-surface)]">
            {name} • ${price.toFixed(2)}
          </span>
        </div>
        <div className="flex w-full items-center gap-4 sm:w-auto sm:justify-end">
          <div className="flex flex-1 items-center rounded-full bg-[color:var(--surface-container-low)] px-4 py-2 sm:flex-none">
            <button
              type="button"
              className="p-2 text-[color:var(--outline)] transition-colors hover:text-[color:var(--primary)] disabled:opacity-40"
              disabled={qty < 2}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <IconRemove className="h-5 w-5" />
            </button>
            <span className="min-w-[3rem] px-4 text-center font-medium">{qty}</span>
            <button
              type="button"
              className="p-2 text-[color:var(--outline)] transition-colors hover:text-[color:var(--primary)]"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Increase quantity"
            >
              <IconAdd className="h-5 w-5" />
            </button>
          </div>
          <button
            type="button"
            disabled={disabled || loading}
            onClick={() => void add()}
            className="hero-gradient flex flex-1 items-center justify-center gap-3 rounded-full px-8 py-4 font-medium tracking-wide text-[color:var(--on-primary)] shadow-md transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 sm:flex-none md:px-12"
          >
            <IconShoppingCart className="h-6 w-6 text-[color:var(--on-primary)]" />
            {t("product.addToCollection")}
          </button>
        </div>
      </div>
    </div>
  );
}
