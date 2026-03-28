"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiJson } from "@/lib/api";

type Stats = {
  totalOrders: number;
  pendingOrders: number;
  revenue: number;
  users: number;
  products: number;
  categories: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    void apiJson<Stats>("/admin/dashboard/stats").then(setStats);
  }, []);

  if (!stats) {
    return <p className="p-8 text-center">Loading dashboard…</p>;
  }

  const cards = [
    { label: "Orders", value: stats.totalOrders },
    { label: "Pending", value: stats.pendingOrders },
    { label: "Revenue", value: `$${stats.revenue.toFixed(2)}` },
    { label: "Users", value: stats.users },
    { label: "Products", value: stats.products },
    { label: "Categories", value: stats.categories },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">Admin</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl bg-[color:var(--surface-lowest)] px-6 py-5 shadow-sm"
          >
            <p className="text-sm text-[color:var(--on-surface-muted)]">{c.label}</p>
            <p className="mt-1 font-serif text-2xl text-[color:var(--primary)]">{c.value}</p>
          </div>
        ))}
      </div>
      <nav className="mt-10 flex flex-wrap gap-4 text-sm font-medium">
        <Link href="/admin/products" className="text-[color:var(--secondary)] underline">
          Products
        </Link>
        <Link href="/admin/categories" className="text-[color:var(--secondary)] underline">
          Categories
        </Link>
        <Link href="/admin/orders" className="text-[color:var(--secondary)] underline">
          Orders
        </Link>
        <Link href="/admin/users" className="text-[color:var(--secondary)] underline">
          Users
        </Link>
      </nav>
    </div>
  );
}
