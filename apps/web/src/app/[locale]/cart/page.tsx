"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Protected } from "@/components/auth/Protected";
import { IconAdd, IconDelete, IconRemove } from "@/components/icons/StitchIcons";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";
import { withLocaleQuery } from "@/lib/i18n/withLocaleQuery";
import { mediaUrl } from "@/lib/media";
import { STITCH_PHOTO } from "@/lib/stitch-photos";

type Line = {
  productId: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    images?: string[];
  };
  quantity: number;
};

type Cart = { items: Line[] };

export default function CartPage() {
  return (
    <Protected>
      <CartContent />
    </Protected>
  );
}

function CartContent() {
  const { t } = useI18n();
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : "en";
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const c = await apiJson<Cart>(withLocaleQuery("/cart", locale));
      setCart(c);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    void load();
  }, [locale]);

  async function updateQty(productId: string, quantity: number) {
    await apiJson(withLocaleQuery("/cart/items", locale), {
      method: "PATCH",
      body: JSON.stringify({ productId, quantity }),
    });
    await load();
  }

  async function remove(productId: string) {
    await apiJson(withLocaleQuery(`/cart/items/${productId}`, locale), { method: "DELETE" });
    await load();
  }

  if (error) {
    return <p className="p-8 text-center text-red-700">{error}</p>;
  }
  if (!cart) {
    return <p className="p-8 text-center text-[color:var(--on-surface-muted)]">{t("cart.loading")}</p>;
  }

  const subtotal = cart.items.reduce(
    (s, l) => s + l.productId.price * l.quantity,
    0,
  );
  const shipping = subtotal > 0 ? 12 : 0;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  return (
    <div className="mx-auto min-h-screen max-w-screen-2xl px-4 pb-24 sm:px-8 lg:px-12">
      <header className="mb-16">
        <h1 className="mb-4 font-serif text-5xl tracking-tight text-[color:var(--primary)] md:text-7xl">
          {t("cart.title")}
        </h1>
        <p className="font-sans text-lg text-[color:var(--on-surface-muted)]">{t("cart.subtitle")}</p>
      </header>

      {cart.items.length === 0 ? (
        <p className="text-[color:var(--on-surface-muted)]">
          {t("cart.empty")}{" "}
          <Link href={`/${locale}/catalog`} className="text-[color:var(--secondary)] underline">
            {t("cart.browse")}
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12">
          <div className="flex flex-col gap-12 lg:col-span-8">
            {cart.items.map((line) => {
              const p = line.productId;
              const img = p.images?.[0];
              return (
                <div
                  key={p._id}
                  className="group flex flex-col items-center gap-8 pb-12 md:flex-row md:items-start"
                >
                  <Link
                    href={`/${locale}/product/${p.slug}`}
                    className="relative h-80 w-full shrink-0 overflow-hidden rounded-lg bg-[color:var(--surface-container-low)] md:w-64"
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={mediaUrl(img)}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : null}
                  </Link>
                  <div className="flex w-full flex-grow flex-col justify-between py-2 text-center md:text-left">
                    <div className="space-y-2">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                        <Link href={`/${locale}/product/${p.slug}`}>
                          <h3 className="font-serif text-3xl text-[color:var(--primary)]">{p.name}</h3>
                        </Link>
                        <p className="font-serif text-2xl text-[color:var(--tertiary)]">
                          ${p.price.toFixed(2)}
                        </p>
                      </div>
                      <p className="text-sm font-medium tracking-wider text-[color:var(--on-surface-muted)] uppercase">
                        {t("cart.specimen")}
                      </p>
                      <p className="mt-2 text-sm text-[color:var(--secondary)] italic">{t("cart.packed")}</p>
                    </div>
                    <div className="mt-8 flex flex-col items-center justify-between gap-6 md:flex-row">
                      <div className="flex w-fit items-center self-center rounded-full bg-[color:var(--surface-container-low)] px-4 py-2 md:self-start">
                        <button
                          type="button"
                          className="p-1 text-[color:var(--outline)] transition-colors hover:text-[color:var(--primary)]"
                          onClick={() => void updateQty(p._id, Math.max(1, line.quantity - 1))}
                          aria-label={t("cart.decreaseQty")}
                        >
                          <IconRemove className="h-5 w-5" />
                        </button>
                        <span className="min-w-[3rem] px-6 text-center text-lg font-medium">{line.quantity}</span>
                        <button
                          type="button"
                          className="p-1 text-[color:var(--outline)] transition-colors hover:text-[color:var(--primary)]"
                          onClick={() => void updateQty(p._id, line.quantity + 1)}
                          aria-label={t("cart.increaseQty")}
                        >
                          <IconAdd className="h-5 w-5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => void remove(p._id)}
                        className="flex items-center gap-2 self-center text-sm font-medium tracking-widest text-[color:var(--outline-variant)] uppercase transition-all hover:text-[color:var(--error)] md:self-end"
                      >
                        <IconDelete className="h-5 w-5 shrink-0" />
                        {t("cart.remove")}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="mt-8 rounded-xl bg-[color:var(--surface-container-low)] p-10 md:p-12">
              <h4 className="mb-8 font-serif text-2xl text-[color:var(--primary)]">{t("cart.complementary")}</h4>
              <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
                <div className="flex flex-col gap-4">
                  <div className="aspect-square overflow-hidden rounded-lg bg-[color:var(--surface-lowest)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={STITCH_PHOTO.cartSoilMix}
                      alt=""
                      className="h-full w-full object-cover grayscale transition-all duration-500 hover:grayscale-0"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-[color:var(--primary)]">{t("cart.upsellSoil")}</p>
                    <p className="text-sm text-[color:var(--on-surface-muted)]">$24.00</p>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <div className="aspect-square overflow-hidden rounded-lg bg-[color:var(--surface-lowest)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={STITCH_PHOTO.cartMister}
                      alt=""
                      className="h-full w-full object-cover grayscale transition-all duration-500 hover:grayscale-0"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-[color:var(--primary)]">{t("cart.upsellMister")}</p>
                    <p className="text-sm text-[color:var(--on-surface-muted)]">$38.00</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-36 lg:col-span-4">
            <div className="flex flex-col gap-8 rounded-xl bg-[color:var(--surface-lowest)] p-10 shadow-[0_10px_30px_rgba(27,28,26,0.03)]">
              <h2 className="border-b border-[color:var(--surface-container)] pb-6 font-serif text-3xl text-[color:var(--primary)]">
                {t("cart.summary")}
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[color:var(--on-surface-muted)]">
                  <span className="text-sm tracking-widest uppercase">{t("cart.subtotal")}</span>
                  <span className="font-medium text-[color:var(--on-surface)]">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-[color:var(--on-surface-muted)]">
                  <span className="text-sm tracking-widest uppercase">{t("cart.shipping")}</span>
                  <span className="font-medium text-[color:var(--on-surface)]">${shipping.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-[color:var(--on-surface-muted)]">
                  <span className="text-sm tracking-widest uppercase">{t("cart.tax")}</span>
                  <span className="font-medium text-[color:var(--on-surface)]">${tax.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex items-end justify-between border-t border-[color:var(--surface-container-high)] pt-6">
                <span className="font-serif text-2xl text-[color:var(--primary)]">{t("cart.total")}</span>
                <div className="text-right">
                  <span className="block font-serif text-3xl text-[color:var(--tertiary)]">${total.toFixed(2)}</span>
                  <span className="text-[10px] tracking-tighter text-[color:var(--outline)] uppercase">
                    {t("cart.currency")}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-4">
                <Link
                  href={`/${locale}/checkout`}
                  className="w-full rounded-full bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--primary-container)] py-5 text-center text-sm font-medium tracking-widest text-[color:var(--on-primary)] uppercase shadow-md transition-all hover:opacity-90 active:scale-[0.98]"
                >
                  {t("cart.checkout")}
                </Link>
                <Link
                  href={`/${locale}/catalog`}
                  className="w-full rounded-full bg-[color:var(--surface-container-high)] py-5 text-center text-sm font-medium tracking-widest text-[color:var(--on-surface)] uppercase transition-all hover:bg-[color:var(--surface-container-highest)]"
                >
                  {t("cart.continue")}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
