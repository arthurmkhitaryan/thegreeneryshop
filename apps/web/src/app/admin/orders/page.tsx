"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/lib/api";

type Order = {
  _id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
};

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);

  async function load() {
    const r = await apiJson<{ items: Order[] }>("/admin/orders");
    setItems(r.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(id: string, status: string) {
    await apiJson(`/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">Orders</h1>
      <ul className="mt-8 space-y-4">
        {items.map((o) => (
          <li
            key={o._id}
            className="flex flex-col gap-3 rounded-2xl bg-[color:var(--surface-lowest)] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium">{new Date(o.createdAt).toLocaleString()}</p>
              <p className="text-sm text-[color:var(--tertiary)]">${o.totalAmount.toFixed(2)}</p>
            </div>
            <select
              value={o.status}
              onChange={(e) => void setStatus(o._id, e.target.value)}
              className="rounded-lg border-0 bg-[color:var(--surface-container-low)] px-3 py-2 text-sm capitalize"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}
