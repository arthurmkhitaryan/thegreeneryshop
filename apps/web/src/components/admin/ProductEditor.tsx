"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AdminImageUrlsEditor } from "@/components/admin/AdminImageUrlsEditor";
import { apiJson } from "@/lib/api";
import {
  displayI18n,
  emptyTri,
  normalizeI18n,
  toI18nDto,
  type I18nTri,
} from "@/lib/i18n/admin-i18n";

/** Raw admin API row — text fields may be legacy strings or { en, ru, hy } */
export type AdminProductRow = {
  _id: string;
  name: unknown;
  slug: string;
  shortDescription?: unknown;
  description?: unknown;
  price: number;
  compareAtPrice?: number;
  images?: string[];
  category?: { _id: string; name: unknown; slug: string };
  stock: number;
  isActive: boolean;
  sku?: string;
  tags?: string[];
  sortOrder?: number;
  seoTitle?: unknown;
  seoDescription?: unknown;
  featured?: boolean;
  careLight?: unknown;
  careWater?: unknown;
  careHumidity?: unknown;
  careSoil?: unknown;
  dimensionsLabel?: unknown;
  potLabel?: unknown;
  customAttributes?: { key: string; value: unknown }[];
  lowStockThreshold?: number;
};

export type CategoryOption = { _id: string; name: unknown };

const LANGS = [
  { k: "en" as const, label: "English" },
  { k: "ru" as const, label: "Русский" },
  { k: "hy" as const, label: "Հայերեն" },
];

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyForm() {
  return {
    name: emptyTri(),
    slug: "",
    sku: "",
    shortDescription: emptyTri(),
    description: emptyTri(),
    price: "0",
    compareAtPrice: "",
    categoryId: "",
    stock: "0",
    isActive: true,
    featured: false,
    sortOrder: "0",
    tags: "",
    seoTitle: emptyTri(),
    seoDescription: emptyTri(),
    careLight: emptyTri(),
    careWater: emptyTri(),
    careHumidity: emptyTri(),
    careSoil: emptyTri(),
    dimensionsLabel: emptyTri(),
    potLabel: emptyTri(),
    lowStockThreshold: "",
    images: [] as string[],
    customAttributes: [] as { key: string; value: I18nTri }[],
  };
}

type FormState = ReturnType<typeof emptyForm>;

function fromProduct(p: AdminProductRow): FormState {
  const catId =
    p.category && typeof p.category === "object" && "_id" in p.category
      ? p.category._id
      : "";
  return {
    name: normalizeI18n(p.name),
    slug: p.slug ?? "",
    sku: p.sku ?? "",
    shortDescription: normalizeI18n(p.shortDescription),
    description: normalizeI18n(p.description),
    price: String(p.price ?? 0),
    compareAtPrice: p.compareAtPrice != null && p.compareAtPrice > 0 ? String(p.compareAtPrice) : "",
    categoryId: catId,
    stock: String(p.stock ?? 0),
    isActive: p.isActive !== false,
    featured: !!p.featured,
    sortOrder: String(p.sortOrder ?? 0),
    tags: (p.tags ?? []).join(", "),
    seoTitle: normalizeI18n(p.seoTitle),
    seoDescription: normalizeI18n(p.seoDescription),
    careLight: normalizeI18n(p.careLight),
    careWater: normalizeI18n(p.careWater),
    careHumidity: normalizeI18n(p.careHumidity),
    careSoil: normalizeI18n(p.careSoil),
    dimensionsLabel: normalizeI18n(p.dimensionsLabel),
    potLabel: normalizeI18n(p.potLabel),
    lowStockThreshold:
      p.lowStockThreshold != null && p.lowStockThreshold >= 0 ? String(p.lowStockThreshold) : "",
    images: [...(p.images ?? [])],
    customAttributes: (p.customAttributes ?? []).map((a) => ({
      key: a.key,
      value: normalizeI18n(a.value),
    })),
  };
}

function TriBlock({
  title,
  value,
  onChange,
  multiline,
  enRequired,
  inputCls,
  labelCls,
}: {
  title: string;
  value: I18nTri;
  onChange: (v: I18nTri) => void;
  multiline?: boolean;
  enRequired?: boolean;
  inputCls: string;
  labelCls: string;
}) {
  return (
    <div className="space-y-2">
      <span className={labelCls}>{title}</span>
      <div className="grid gap-3 sm:grid-cols-3">
        {LANGS.map(({ k, label }) => (
          <label key={k} className="block min-w-0">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-[color:var(--on-surface-muted)]">
              {label}
            </span>
            {multiline ? (
              <textarea
                className={`${inputCls} min-h-[72px]`}
                value={value[k]}
                onChange={(e) => onChange({ ...value, [k]: e.target.value })}
                required={enRequired && k === "en"}
              />
            ) : (
              <input
                className={inputCls}
                value={value[k]}
                onChange={(e) => onChange({ ...value, [k]: e.target.value })}
                required={enRequired && k === "en"}
              />
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

export function ProductEditor({
  productId,
  categories,
}: {
  productId?: string;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(!!productId);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    setErr(null);
    try {
      const p = await apiJson<AdminProductRow>(`/admin/products/${productId}`);
      setForm(fromProduct(p));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void load();
  }, [load]);

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function parseTags(s: string): string[] {
    return s
      .split(/[,;\n]+/)
      .map((t) => t.trim())
      .filter(Boolean);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    if (form.name.en.trim().length < 2) {
      setErr("English name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      const tags = parseTags(form.tags);
      const stock = Math.max(0, parseInt(form.stock, 10) || 0);
      const price = Math.max(0, parseFloat(form.price) || 0);
      const sortOrder = parseInt(form.sortOrder, 10);
      const compareRaw = form.compareAtPrice.trim();
      const compareParsed = compareRaw ? Math.max(0, parseFloat(compareRaw)) : 0;
      const lowRaw = form.lowStockThreshold.trim();
      const lowStockThreshold = lowRaw !== "" ? Math.max(0, parseInt(lowRaw, 10) || 0) : undefined;

      const customRows = form.customAttributes
        .filter(
          (a) =>
            a.key.trim() &&
            (a.value.en.trim() || a.value.ru.trim() || a.value.hy.trim()),
        )
        .map((a) => ({ key: a.key.trim(), value: toI18nDto(a.value) }));

      const payload: Record<string, unknown> = {
        name: toI18nDto(form.name),
        slug: form.slug.trim().toLowerCase(),
        shortDescription: toI18nDto(form.shortDescription),
        description: toI18nDto(form.description),
        price,
        images: form.images,
        categoryId: form.categoryId,
        stock,
        isActive: form.isActive,
        sku: form.sku.trim(),
        tags: tags.length ? tags : undefined,
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
        seoTitle: toI18nDto(form.seoTitle),
        seoDescription: toI18nDto(form.seoDescription),
        featured: form.featured,
        careLight: toI18nDto(form.careLight),
        careWater: toI18nDto(form.careWater),
        careHumidity: toI18nDto(form.careHumidity),
        careSoil: toI18nDto(form.careSoil),
        dimensionsLabel: toI18nDto(form.dimensionsLabel),
        potLabel: toI18nDto(form.potLabel),
        customAttributes: customRows,
      };

      if (productId) {
        payload.compareAtPrice = compareRaw === "" ? 0 : compareParsed > 0 ? compareParsed : 0;
      } else if (compareParsed > 0) {
        payload.compareAtPrice = compareParsed;
      }

      if (lowStockThreshold !== undefined) {
        payload.lowStockThreshold = lowStockThreshold;
      }

      if (productId) {
        await apiJson(`/admin/products/${productId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setMsg("Saved.");
        await load();
      } else {
        const created = await apiJson<{ _id?: string; id?: string }>("/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        const newId = created._id ?? created.id;
        setMsg("Created.");
        if (newId) {
          router.replace(`/admin/products/${newId}`);
          router.refresh();
        }
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-[color:var(--on-surface-muted)]">Loading product…</p>;
  }

  const inputCls =
    "rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm w-full min-w-0";
  const labelCls = "block text-xs font-medium text-[color:var(--on-surface-muted)] mb-1";

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl text-[color:var(--primary)] md:text-3xl">
          {productId ? "Edit product" : "New product"}
        </h1>
        <Link
          href="/admin/products"
          className="text-sm text-[color:var(--secondary)] underline underline-offset-2"
        >
          ← Back to list
        </Link>
      </div>

      {err && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{err}</p>}
      {msg && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{msg}</p>}

      <details
        open
        className="rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6"
      >
        <summary className="cursor-pointer font-serif text-lg text-[color:var(--primary)]">
          Basics &amp; inventory
        </summary>
        <div className="mt-6 space-y-6">
          <div>
            <TriBlock
              title="Name *"
              value={form.name}
              onChange={(v) => patch("name", v)}
              enRequired
              inputCls={inputCls}
              labelCls={labelCls}
            />
            <button
              type="button"
              className="mt-2 text-xs text-[color:var(--secondary)] underline"
              onClick={() => patch("slug", slugify(form.name.en))}
            >
              Generate slug from English name
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Slug *</label>
              <input
                className={inputCls}
                value={form.slug}
                onChange={(e) => patch("slug", e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelCls}>SKU</label>
              <input
                className={inputCls}
                value={form.sku}
                onChange={(e) => patch("sku", e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select
                className={inputCls}
                value={form.categoryId}
                onChange={(e) => patch("categoryId", e.target.value)}
                required
              >
                <option value="">Select…</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {displayI18n(c.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Price (USD) *</label>
              <input
                className={inputCls}
                type="number"
                min={0}
                step="0.01"
                value={form.price}
                onChange={(e) => patch("price", e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Compare-at price (optional)</label>
              <input
                className={inputCls}
                type="number"
                min={0}
                step="0.01"
                value={form.compareAtPrice}
                onChange={(e) => patch("compareAtPrice", e.target.value)}
                placeholder="Was price"
              />
            </div>
            <div>
              <label className={labelCls}>Stock</label>
              <input
                className={inputCls}
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => patch("stock", e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Low-stock alert (optional)</label>
              <input
                className={inputCls}
                type="number"
                min={0}
                value={form.lowStockThreshold}
                onChange={(e) => patch("lowStockThreshold", e.target.value)}
                placeholder="Notify when below"
              />
            </div>
            <div>
              <label className={labelCls}>Sort order</label>
              <input
                className={inputCls}
                type="number"
                value={form.sortOrder}
                onChange={(e) => patch("sortOrder", e.target.value)}
                title="Lower numbers appear first in catalog when sorted by order"
              />
            </div>
            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => patch("isActive", e.target.checked)}
                />
                Active (visible in shop)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => patch("featured", e.target.checked)}
                />
                Featured (home / highlights)
              </label>
            </div>
          </div>
        </div>
      </details>

      <details
        open
        className="rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6"
      >
        <summary className="cursor-pointer font-serif text-lg text-[color:var(--primary)]">
          Descriptions
        </summary>
        <div className="mt-6 space-y-6">
          <TriBlock
            title="Short line (cards, teasers)"
            value={form.shortDescription}
            onChange={(v) => patch("shortDescription", v)}
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="Full description"
            value={form.description}
            onChange={(v) => patch("description", v)}
            multiline
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <div>
            <label className={labelCls}>Tags (comma-separated)</label>
            <input
              className={inputCls}
              value={form.tags}
              onChange={(e) => patch("tags", e.target.value)}
              placeholder="rare, indoor, pet-safe"
            />
          </div>
        </div>
      </details>

      <details
        open
        className="rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6"
      >
        <summary className="cursor-pointer font-serif text-lg text-[color:var(--primary)]">
          Images
        </summary>
        <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">
          First image is the main catalog photo. Drag order with Up / Down.
        </p>
        <div className="mt-4">
          <AdminImageUrlsEditor
            images={form.images}
            onChange={(images) => patch("images", images)}
            disabled={saving}
          />
        </div>
      </details>

      <details className="rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6">
        <summary className="cursor-pointer font-serif text-lg text-[color:var(--primary)]">
          Care &amp; specs (product page)
        </summary>
        <div className="mt-6 space-y-6">
          <TriBlock
            title="Height / dimensions label"
            value={form.dimensionsLabel}
            onChange={(v) => patch("dimensionsLabel", v)}
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="Pot label"
            value={form.potLabel}
            onChange={(v) => patch("potLabel", v)}
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="Light"
            value={form.careLight}
            onChange={(v) => patch("careLight", v)}
            multiline
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="Water / hydration"
            value={form.careWater}
            onChange={(v) => patch("careWater", v)}
            multiline
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="Humidity"
            value={form.careHumidity}
            onChange={(v) => patch("careHumidity", v)}
            multiline
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="Soil & nutrition"
            value={form.careSoil}
            onChange={(v) => patch("careSoil", v)}
            multiline
            inputCls={inputCls}
            labelCls={labelCls}
          />
        </div>
      </details>

      <details className="rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6">
        <summary className="cursor-pointer font-serif text-lg text-[color:var(--primary)]">
          SEO
        </summary>
        <div className="mt-6 space-y-6">
          <TriBlock
            title="SEO title"
            value={form.seoTitle}
            onChange={(v) => patch("seoTitle", v)}
            inputCls={inputCls}
            labelCls={labelCls}
          />
          <TriBlock
            title="SEO description"
            value={form.seoDescription}
            onChange={(v) => patch("seoDescription", v)}
            multiline
            inputCls={inputCls}
            labelCls={labelCls}
          />
        </div>
      </details>

      <details className="rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6">
        <summary className="cursor-pointer font-serif text-lg text-[color:var(--primary)]">
          Custom attributes
        </summary>
        <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">
          Key (Latin) + value in three languages (e.g. Light level → Bright indirect).
        </p>
        <div className="mt-4 space-y-6">
          {form.customAttributes.map((row, i) => (
            <div key={i} className="rounded-xl border border-[color:var(--outline-variant)]/15 p-4">
              <div className="mb-3">
                <label className={labelCls}>Key</label>
                <input
                  className={inputCls}
                  placeholder="e.g. light_level"
                  value={row.key}
                  onChange={(e) => {
                    const next = [...form.customAttributes];
                    next[i] = { ...next[i], key: e.target.value };
                    patch("customAttributes", next);
                  }}
                />
              </div>
              <TriBlock
                title="Value"
                value={row.value}
                onChange={(v) => {
                  const next = [...form.customAttributes];
                  next[i] = { ...next[i], value: v };
                  patch("customAttributes", next);
                }}
                multiline
                inputCls={inputCls}
                labelCls={labelCls}
              />
              <button
                type="button"
                className="mt-3 rounded-lg border px-3 py-2 text-sm text-red-700"
                onClick={() =>
                  patch(
                    "customAttributes",
                    form.customAttributes.filter((_, j) => j !== i),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-sm text-[color:var(--secondary)] underline"
            onClick={() =>
              patch("customAttributes", [...form.customAttributes, { key: "", value: emptyTri() }])
            }
          >
            + Add row
          </button>
        </div>
      </details>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[color:var(--primary)] px-8 py-3 text-sm font-medium text-[color:var(--on-primary)] disabled:opacity-50"
        >
          {saving ? "Saving…" : productId ? "Save changes" : "Create product"}
        </button>
        {productId && (
          <Link
            href={`/en/product/${form.slug}`}
            className="rounded-full border border-[color:var(--outline-variant)] px-6 py-3 text-sm"
            target="_blank"
            rel="noreferrer"
          >
            View in shop (EN)
          </Link>
        )}
      </div>
    </form>
  );
}
