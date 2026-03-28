"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { API_URL } from "@/lib/config";
import { useI18n } from "@/lib/i18n/provider";
import { setTokens } from "@/lib/session";
import { useAuthStore } from "@/stores/useAuthStore";

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Loading…</p>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams();
  const locale = typeof params.locale === "string" ? params.locale : "en";
  const sp = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof data.message === "string"
            ? data.message
            : t("common.error"),
        );
        return;
      }
      if (data.accessToken && data.refreshToken) {
        setTokens(data.accessToken, data.refreshToken);
      }
      setUser(data.user);
      await fetchMe();
      const from = sp.get("from") || "/";
      router.replace(from);
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">{t("auth.loginTitle")}</h1>
      <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">{t("auth.loginLead")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          <span className="text-[color:var(--on-surface-muted)]">{t("auth.email")}</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border-0 bg-[color:var(--surface-container-low)] px-4 py-3 outline-none ring-1 ring-[color:var(--outline-variant)]/25 focus:ring-[color:var(--primary)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-[color:var(--on-surface-muted)]">{t("auth.password")}</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border-0 bg-[color:var(--surface-container-low)] px-4 py-3 outline-none ring-1 ring-[color:var(--outline-variant)]/25 focus:ring-[color:var(--primary)]"
          />
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[linear-gradient(135deg,var(--primary)_0%,var(--primary-container)_100%)] py-3.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? t("auth.signingIn") : t("auth.login")}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[color:var(--on-surface-muted)]">
        {t("auth.noAccount")}{" "}
        <Link href={`/${locale}/auth/register`} className="font-medium text-[color:var(--secondary)]">
          {t("auth.registerLink")}
        </Link>
      </p>
      <p className="mt-4 text-center text-xs text-[color:var(--on-surface-muted)]">
        {t("auth.adminDemo")} <code>admin@plantshop.local</code> / <code>Admin123456</code>
      </p>
    </div>
  );
}

