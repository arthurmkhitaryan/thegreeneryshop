"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProductEditor, type CategoryOption } from "@/components/admin/ProductEditor";
import { apiJson } from "@/lib/api";

export default function AdminEditProductPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const [categories, setCategories] = useState<CategoryOption[] | null>(null);

  useEffect(() => {
    void apiJson<CategoryOption[]>("/admin/categories").then(setCategories);
  }, []);

  if (categories === null) {
    return <p className="p-8 text-center text-[color:var(--on-surface-muted)]">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <ProductEditor productId={id} categories={categories} />
    </div>
  );
}
