"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Protected } from "@/components/auth/Protected";
import { apiJson } from "@/lib/api";
import { useI18n } from "@/lib/i18n/provider";
import { withLocaleQuery } from "@/lib/i18n/withLocaleQuery";

export default function CheckoutPage() {
  return (
    <Protected>
      <CheckoutForm />
    </Protected>
  );
}

function CheckoutForm() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : "en";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");

  useEffect(() => {
    void apiJson<{ items: unknown[] }>(withLocaleQuery("/cart", locale))
      .then((c) => {
        if (!c.items?.length) router.replace(`/${locale}/cart`);
      })
      .catch(() => router.replace(`/${locale}/cart`));
  }, [router, locale]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiJson("/orders", {
        method: "POST",
        body: JSON.stringify({
          shippingAddress: {
            fullName,
            line1,
            line2: line2 || undefined,
            city,
            postalCode,
            country,
          },
        }),
      });
      router.replace(`/${locale}/orders`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">{t("checkout.title")}</h1>
      <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">{t("checkout.lead")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <Field label={t("checkout.fullName")} value={fullName} onChange={setFullName} required />
        <Field label={t("checkout.line1")} value={line1} onChange={setLine1} required />
        <Field label={t("checkout.line2")} value={line2} onChange={setLine2} />
        <Field label={t("checkout.city")} value={city} onChange={setCity} required />
        <Field label={t("checkout.postal")} value={postalCode} onChange={setPostalCode} required />
        <Field label={t("checkout.country")} value={country} onChange={setCountry} required />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[linear-gradient(135deg,var(--primary)_0%,var(--primary-container)_100%)] py-3.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? t("checkout.placing") : t("checkout.placeOrder")}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block text-sm">
      <span className="text-[color:var(--on-surface-muted)]">{label}</span>
      <input
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border-0 bg-[color:var(--surface-container-low)] px-4 py-3 outline-none ring-1 ring-[color:var(--outline-variant)]/25"
      />
    </label>
  );
}
