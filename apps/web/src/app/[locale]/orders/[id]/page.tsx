"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Protected } from "@/components/auth/Protected";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";
import { mediaUrl } from "@/lib/media";

type OrderDetail = {
  _id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  shippingAddress: Record<string, string>;
};

export default function OrderDetailPage() {
  return (
    <Protected>
      <OrderBody />
    </Protected>
  );
}

function OrderBody() {
  const { t } = useI18n();
  const { id, locale: localeParam } = useParams<{ id: string; locale: string }>();
  const locale = typeof localeParam === "string" ? localeParam : "en";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    void apiJson<OrderDetail>(`/orders/${id}`)
      .then(setOrder)
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) {
    return (
      <p className="p-8 text-center text-red-700">
        {error}{" "}
        <Link href={`/${locale}/orders`} className="underline">
          {t("orders.back")}
        </Link>
      </p>
    );
  }
  if (!order) {
    return <p className="p-8 text-center">{t("common.loading")}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href={`/${locale}/orders`} className="text-sm text-[color:var(--secondary)]">
        ← {t("orders.title")}
      </Link>
      <h1 className="mt-4 font-serif text-3xl text-[color:var(--primary)]">{t("orders.detailTitle")}</h1>
      <p className="mt-2 text-sm capitalize text-[color:var(--on-surface-muted)]">
        {order.status} · {new Date(order.createdAt).toLocaleString()}
      </p>
      <ul className="mt-8 space-y-4">
        {order.items.map((item, i) => (
          <li
            key={i}
            className="flex gap-4 rounded-2xl bg-[color:var(--surface-lowest)] p-4"
          >
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mediaUrl(item.image)}
                alt=""
                className="h-16 w-16 rounded-lg object-cover"
              />
            ) : (
              <div className="h-16 w-16 rounded-lg bg-[color:var(--surface-container-low)]" />
            )}
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-[color:var(--on-surface-muted)]">
                {item.quantity} × ${item.price.toFixed(2)}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 rounded-2xl bg-[color:var(--surface-container-low)] p-6">
        <h2 className="font-medium text-[color:var(--on-surface)]">{t("orders.shipTo")}</h2>
        <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">
          {order.shippingAddress.fullName}
          <br />
          {order.shippingAddress.line1}
          <br />
          {order.shippingAddress.line2 ? (
            <>
              {order.shippingAddress.line2}
              <br />
            </>
          ) : null}
          {order.shippingAddress.city}, {order.shippingAddress.postalCode}
          <br />
          {order.shippingAddress.country}
        </p>
        <p className="mt-4 font-serif text-xl text-[color:var(--tertiary)]">
          {t("orders.total")} ${order.totalAmount.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
