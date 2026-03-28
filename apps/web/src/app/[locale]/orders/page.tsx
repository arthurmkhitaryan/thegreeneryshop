"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Protected } from "@/components/auth/Protected";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";

type Order = {
  _id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
};

export default function OrdersPage() {
  return (
    <Protected>
      <OrdersList />
    </Protected>
  );
}

function OrdersList() {
  const { t } = useI18n();
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : "en";
  const [data, setData] = useState<{ items: Order[] } | null>(null);

  useEffect(() => {
    void apiJson<{ items: Order[] }>("/orders").then(setData);
  }, []);

  if (!data) {
    return <p className="p-8 text-center">{t("common.loading")}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">{t("orders.title")}</h1>
      {data.items.length === 0 ? (
        <p className="mt-6 text-[color:var(--on-surface-muted)]">
          {t("orders.empty")}{" "}
          <Link href={`/${locale}/catalog`} className="text-[color:var(--secondary)] underline">
            {t("orders.shop")}
          </Link>
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {data.items.map((o) => (
            <li
              key={o._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[color:var(--surface-lowest)] px-5 py-4"
            >
              <div>
                <p className="font-medium text-[color:var(--on-surface)]">
                  {new Date(o.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm capitalize text-[color:var(--on-surface-muted)]">
                  {o.status}
                </p>
              </div>
              <p className="font-serif text-lg text-[color:var(--tertiary)]">
                ${o.totalAmount.toFixed(2)}
              </p>
              <Link
                href={`/${locale}/orders/${o._id}`}
                className="text-sm font-medium text-[color:var(--secondary)]"
              >
                {t("orders.details")}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
