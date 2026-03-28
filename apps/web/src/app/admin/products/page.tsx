import { Suspense } from "react";
import { AdminProductsListClient } from "./AdminProductsListClient";

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-center text-[color:var(--on-surface-muted)] sm:px-6">
          Loading products…
        </div>
      }
    >
      <AdminProductsListClient />
    </Suspense>
  );
}
