"use client";

import { useEffect, useState } from "react";
import { AdminCategoryImageField } from "@/components/admin/AdminCategoryImageField";
import { apiJson } from "@/lib/api";
import { displayI18n, emptyTri, normalizeI18n, toI18nDto, type I18nTri } from "@/lib/i18n/admin-i18n";
import { mediaUrl } from "@/lib/media";

type Category = {
  _id: string;
  name: unknown;
  slug: string;
  description?: unknown;
  image?: string;
};

const LANGS = [
  { k: "en" as const, label: "EN" },
  { k: "ru" as const, label: "RU" },
  { k: "hy" as const, label: "HY" },
];

function TriName({
  value,
  onChange,
  inputCls,
}: {
  value: I18nTri;
  onChange: (v: I18nTri) => void;
  inputCls: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {LANGS.map(({ k, label }) => (
        <label key={k} className="block min-w-0">
          <span className="mb-1 block text-[10px] font-medium uppercase text-[color:var(--on-surface-muted)]">
            Name ({label}){k === "en" ? " *" : ""}
          </span>
          <input
            className={inputCls}
            value={value[k]}
            onChange={(e) => onChange({ ...value, [k]: e.target.value })}
            required={k === "en"}
          />
        </label>
      ))}
    </div>
  );
}

function TriDesc({
  value,
  onChange,
  inputCls,
}: {
  value: I18nTri;
  onChange: (v: I18nTri) => void;
  inputCls: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {LANGS.map(({ k, label }) => (
        <label key={k} className="block min-w-0">
          <span className="mb-1 block text-[10px] font-medium uppercase text-[color:var(--on-surface-muted)]">
            Description ({label})
          </span>
          <textarea
            className={`${inputCls} min-h-[72px]`}
            value={value[k]}
            onChange={(e) => onChange({ ...value, [k]: e.target.value })}
            rows={3}
          />
        </label>
      ))}
    </div>
  );
}

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState<I18nTri>(emptyTri());
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState<I18nTri>(emptyTri());
  const [image, setImage] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [editName, setEditName] = useState<I18nTri>(emptyTri());
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState<I18nTri>(emptyTri());
  const [editImage, setEditImage] = useState("");

  const inputCls =
    "w-full rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm min-w-0";

  async function load() {
    const r = await apiJson<Category[]>("/admin/categories");
    setItems(r);
  }

  useEffect(() => {
    void load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (name.en.trim().length < 2) {
      setMsg("English name must be at least 2 characters.");
      return;
    }
    try {
      const desc = toI18nDto(description);
      const hasDesc = desc.en || desc.ru || desc.hy;
      await apiJson("/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: toI18nDto(name),
          slug,
          ...(hasDesc ? { description: desc } : {}),
          image: image.trim() || undefined,
        }),
      });
      setName(emptyTri());
      setSlug("");
      setDescription(emptyTri());
      setImage("");
      await load();
      setMsg("Category created.");
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete category? Products may reference it.")) return;
    await apiJson(`/admin/categories/${id}`, { method: "DELETE" });
    await load();
  }

  function openEdit(c: Category) {
    setEditing(c);
    setEditName(normalizeI18n(c.name));
    setEditSlug(c.slug);
    setEditDescription(normalizeI18n(c.description));
    setEditImage(c.image ?? "");
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg(null);
    if (editName.en.trim().length < 2) {
      setMsg("English name must be at least 2 characters.");
      return;
    }
    try {
      await apiJson(`/admin/categories/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: toI18nDto(editName),
          slug: editSlug,
          description: toI18nDto(editDescription),
          image: editImage.trim() || undefined,
        }),
      });
      setEditing(null);
      await load();
      setMsg("Category updated.");
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">Categories</h1>
      <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">
        Name and description in English, Russian, and Armenian — used on the storefront by locale.
      </p>

      <form
        onSubmit={(e) => void create(e)}
        className="mt-8 space-y-4 rounded-2xl border border-[color:var(--outline-variant)]/20 bg-[color:var(--surface-container-low)] p-6"
      >
        <h2 className="font-serif text-lg text-[color:var(--primary)]">New category</h2>
        <TriName value={name} onChange={setName} inputCls={inputCls} />
        <div>
          <label className="mb-1 block text-xs text-[color:var(--on-surface-muted)]">Slug *</label>
          <input
            placeholder="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            className={inputCls}
          />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-[color:var(--on-surface-muted)]">Description (optional)</p>
          <TriDesc value={description} onChange={setDescription} inputCls={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[color:var(--on-surface-muted)]">Cover image</label>
          <AdminCategoryImageField value={image} onChange={setImage} />
        </div>
        <button
          type="submit"
          className="rounded-full bg-[color:var(--primary)] px-6 py-2 text-sm font-medium text-[color:var(--on-primary)]"
        >
          Add category
        </button>
        {msg && <p className="text-sm text-[color:var(--on-surface-muted)]">{msg}</p>}
      </form>

      <ul className="mt-10 space-y-3">
        {items.map((c) => (
          <li
            key={c._id}
            className="rounded-xl border border-[color:var(--outline-variant)]/15 bg-[color:var(--surface-lowest)] p-4 text-sm"
          >
            <div className="flex flex-wrap items-start gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[color:var(--surface-container-low)]">
                {c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaUrl(c.image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-[color:var(--outline)]">
                    —
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-[color:var(--primary)]">{displayI18n(c.name)}</p>
                <p className="text-xs text-[color:var(--on-surface-muted)]">{c.slug}</p>
                {c.description ? (
                  <p className="mt-1 line-clamp-2 text-xs text-[color:var(--on-surface-muted)]">
                    {displayI18n(c.description)}
                  </p>
                ) : null}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="rounded-full border border-[color:var(--primary)] px-4 py-1.5 text-xs text-[color:var(--primary)]"
                >
                  Edit
                </button>
                <button type="button" onClick={() => void remove(c._id)} className="text-xs text-red-700">
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {editing ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal
          aria-labelledby="edit-cat-title"
        >
          <form
            onSubmit={(e) => void saveEdit(e)}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[color:var(--surface-lowest)] p-6 shadow-xl"
          >
            <h2 id="edit-cat-title" className="font-serif text-xl text-[color:var(--primary)]">
              Edit category
            </h2>
            <div className="mt-4 space-y-4">
              <TriName value={editName} onChange={setEditName} inputCls={inputCls} />
              <div>
                <label className="mb-1 block text-xs">Slug</label>
                <input
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <p className="mb-2 text-xs font-medium">Description</p>
                <TriDesc value={editDescription} onChange={setEditDescription} inputCls={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-xs">Cover image</label>
                <AdminCategoryImageField value={editImage} onChange={setEditImage} />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                className="rounded-full bg-[color:var(--primary)] px-6 py-2 text-sm text-[color:var(--on-primary)]"
              >
                Save
              </button>
              <button type="button" className="rounded-full px-4 py-2 text-sm" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
