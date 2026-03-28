"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { AdminProductRow } from "@/components/admin/ProductEditor";
import { apiJson } from "@/lib/api";
import { displayI18n } from "@/lib/i18n/admin-i18n";
import { mediaUrl } from "@/lib/media";

type ListResponse = {
  items: AdminProductRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function AdminProductsListClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const [data, setData] = useState<ListResponse | null>(null);
  const [categories, setCategories] = useState<{ _id: string; name: unknown }[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const q = sp.get("q") ?? "";
  const categoryId = sp.get("categoryId") ?? "";
  const isActive = sp.get("isActive") ?? "";
  const sort = sp.get("sort") ?? "updated";
  const page = Math.max(1, parseInt(sp.get("page") ?? "1", 10) || 1);

  const load = useCallback(async () => {
    setErr(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "12");
      if (q.trim()) params.set("q", q.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (isActive === "true" || isActive === "false") params.set("isActive", isActive);
      if (sort) params.set("sort", sort);
      const r = await apiJson<ListResponse>(`/admin/products?${params.toString()}`);
      setData(r);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [page, q, categoryId, isActive, sort]);

  useEffect(() => {
    void apiJson<{ _id: string; name: unknown }[]>("/admin/categories").then(setCategories);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function setFilter(next: Record<string, string | undefined>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v === undefined || v === "") p.delete(k);
      else p.set(k, v);
    }
    p.set("page", "1");
    router.push(`/admin/products?${p.toString()}`);
  }

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    await apiJson(`/admin/products/${id}`, { method: "DELETE" });
    await load();
  }

  const filterKey = `${page}-${q}-${categoryId}-${isActive}-${sort}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-[color:var(--primary)]">Products</h1>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-[color:var(--primary)] px-6 py-2.5 text-sm font-medium text-[color:var(--on-primary)]"
        >
          + New product
        </Link>
      </div>

      <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">
        Search, filter, and open the full editor for every field — including images, care copy, SEO, and custom
        attributes.
      </p>

      <form
        key={filterKey}
        className="mt-8 grid gap-3 rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-4 sm:grid-cols-2 lg:grid-cols-6"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setFilter({
            q: (fd.get("q") as string) || "",
            categoryId: (fd.get("categoryId") as string) || "",
            isActive: (fd.get("isActive") as string) || "",
            sort: (fd.get("sort") as string) || "updated",
          });
        }}
      >
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs text-[color:var(--on-surface-muted)]">Search</label>
          <input
            name="q"
            defaultValue={q}
            placeholder="Name, slug, SKU…"
            className="w-full rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[color:var(--on-surface-muted)]">Category</label>
          <select
            name="categoryId"
            defaultValue={categoryId}
            className="w-full rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {displayI18n(c.name)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[color:var(--on-surface-muted)]">Status</label>
          <select
            name="isActive"
            defaultValue={isActive}
            className="w-full rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm"
          >
            <option value="">Any</option>
            <option value="true">Active</option>
            <option value="false">Hidden</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[color:var(--on-surface-muted)]">Sort</label>
          <select
            name="sort"
            defaultValue={sort}
            className="w-full rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm"
          >
            <option value="updated">Recently updated</option>
            <option value="created">Newest</option>
            <option value="name">Name A–Z</option>
            <option value="name_desc">Name Z–A</option>
            <option value="price">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="stock">Stock ↑</option>
            <option value="sort_order">Manual order</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-4 py-2 text-sm font-medium"
          >
            Apply
          </button>
        </div>
      </form>

      {err && <p className="mt-4 text-sm text-red-700">{err}</p>}

      {!data ? (
        <p className="mt-8 text-center text-[color:var(--on-surface-muted)]">Loading…</p>
      ) : (
        <>
          <p className="mt-6 text-sm text-[color:var(--on-surface-muted)]">
            {data.total} product{data.total === 1 ? "" : "s"}
            {data.totalPages > 1 ? ` · page ${data.page} of ${data.totalPages}` : ""}
          </p>
          <ul className="mt-4 space-y-3">
            {data.items.map((p) => {
              const thumb = p.images?.[0];
              return (
                <li
                  key={p._id}
                  className="flex flex-wrap items-center gap-4 rounded-xl border border-[color:var(--outline-variant)]/15 bg-[color:var(--surface-lowest)] p-3 sm:p-4"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[color:var(--surface-container-low)]">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={mediaUrl(thumb)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-[color:var(--outline)]">
                        No img
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[color:var(--primary)]">{displayI18n(p.name)}</p>
                    <p className="truncate text-xs text-[color:var(--on-surface-muted)]">
                      {p.slug}
                      {p.sku ? ` · SKU ${p.sku}` : ""}
                    </p>
                    <p className="text-xs text-[color:var(--on-surface-muted)]">
                      {p.category ? displayI18n(p.category.name) : "—"} · sort {p.sortOrder ?? 0}
                      {p.featured ? " · featured" : ""}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-medium">${Number(p.price).toFixed(2)}</p>
                    <p className="text-[color:var(--on-surface-muted)]">stock {p.stock}</p>
                    <p className={p.isActive ? "text-emerald-800" : "text-[color:var(--outline)]"}>
                      {p.isActive ? "active" : "hidden"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link
                      href={`/admin/products/${p._id}`}
                      className="rounded-full border border-[color:var(--primary)] px-4 py-1.5 text-sm text-[color:var(--primary)]"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void remove(p._id)}
                      className="rounded-full px-3 py-1.5 text-sm text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {data.totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  disabled={pg === data.page}
                  onClick={() => {
                    const p = new URLSearchParams(sp.toString());
                    p.set("page", String(pg));
                    router.push(`/admin/products?${p.toString()}`);
                  }}
                  className={`min-w-[2.5rem] rounded-lg px-3 py-1.5 text-sm ${
                    pg === data.page
                      ? "bg-[color:var(--primary)] text-[color:var(--on-primary)]"
                      : "border border-[color:var(--outline-variant)]/40 bg-white"
                  }`}
                >
                  {pg}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
