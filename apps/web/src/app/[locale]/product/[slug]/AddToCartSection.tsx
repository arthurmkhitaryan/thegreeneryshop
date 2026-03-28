"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";
import { withLocaleQuery } from "@/lib/i18n/withLocaleQuery";
import { useAuthStore } from "@/stores/useAuthStore";

export function AddToCartSection({
  productId,
  disabled,
  variant = "default",
}: {
  productId: string;
  disabled: boolean;
  /** `wishlistOnly` — purchase lives in `ProductPurchaseDock` (Stitch sticky bar) */
  variant?: "default" | "wishlistOnly";
}) {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : "en";
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function wishlist() {
    setMsg(null);
    if (!user) {
      router.push(`/${locale}/auth/login?from=` + encodeURIComponent(window.location.pathname));
      return;
    }
    setLoading(true);
    try {
      await apiJson(withLocaleQuery(`/wishlist/${productId}`, locale), { method: "POST" });
      setMsg(t("productUi.savedWishlist"));
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (variant === "wishlistOnly") {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          disabled={loading || disabled}
          onClick={() => void wishlist()}
          className="w-fit rounded-full bg-[color:var(--surface-container-highest)] px-6 py-3 text-sm font-semibold text-[color:var(--on-surface)] transition hover:bg-[color:var(--surface-container-high)] disabled:opacity-50"
        >
          {t("productUi.saveWishlist")}
        </button>
        {msg && <p className="text-sm text-[color:var(--secondary)]">{msg}</p>}
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
      <button
        type="button"
        disabled={loading || disabled}
        onClick={() => void wishlist()}
        className="rounded-full bg-[color:var(--surface-container-highest)] px-6 py-3.5 text-sm font-semibold text-[color:var(--on-surface)]"
      >
        {t("productUi.wishlist")}
      </button>
      {msg && <p className="text-sm text-[color:var(--secondary)]">{msg}</p>}
    </div>
  );
}
