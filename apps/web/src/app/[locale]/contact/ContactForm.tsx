"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";

export function ContactForm() {
  const { t } = useI18n();
  const [sent, setSent] = useState(false);

  return (
    <div className="rounded-2xl border border-[color:var(--outline-variant)]/15 bg-[color:var(--surface-lowest)] p-8 sm:p-10">
      <h2 className="font-serif text-2xl text-[color:var(--primary)]">{t("contact.formTitle")}</h2>
      <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">{t("contact.note")}</p>
      {sent ? (
        <p className="mt-8 rounded-lg bg-[color:var(--secondary-container)]/30 px-4 py-3 text-sm text-[color:var(--on-surface)]">
          {t("contact.thanks")}
        </p>
      ) : (
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <label className="block text-sm">
            <span className="text-[color:var(--on-surface-muted)]">{t("contact.name")}</span>
            <input
              required
              className="mt-1 w-full rounded-lg border border-[color:var(--outline-variant)]/30 bg-white px-4 py-3 text-[color:var(--on-surface)] outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30"
            />
          </label>
          <label className="block text-sm">
            <span className="text-[color:var(--on-surface-muted)]">{t("contact.email")}</span>
            <input
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-[color:var(--outline-variant)]/30 bg-white px-4 py-3 text-[color:var(--on-surface)] outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30"
            />
          </label>
          <label className="block text-sm">
            <span className="text-[color:var(--on-surface-muted)]">{t("contact.subject")}</span>
            <input
              required
              className="mt-1 w-full rounded-lg border border-[color:var(--outline-variant)]/30 bg-white px-4 py-3 text-[color:var(--on-surface)] outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30"
            />
          </label>
          <label className="block text-sm">
            <span className="text-[color:var(--on-surface-muted)]">{t("contact.message")}</span>
            <textarea
              required
              rows={5}
              className="mt-1 w-full rounded-lg border border-[color:var(--outline-variant)]/30 bg-white px-4 py-3 text-[color:var(--on-surface)] outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-[linear-gradient(135deg,var(--primary)_0%,var(--primary-container)_100%)] py-3.5 text-sm font-semibold text-[color:var(--on-primary)] sm:w-auto sm:px-10"
          >
            {t("contact.submit")}
          </button>
        </form>
      )}
    </div>
  );
}
