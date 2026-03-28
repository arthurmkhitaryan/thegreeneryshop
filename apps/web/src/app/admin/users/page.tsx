"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/lib/api";

type Row = {
  _id: string;
  email: string;
  name: string;
  role: string;
  isBlocked: boolean;
};

export default function AdminUsersPage() {
  const [items, setItems] = useState<Row[]>([]);

  async function load() {
    const r = await apiJson<{ items: Row[] }>("/admin/users");
    setItems(r.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggleBlock(u: Row) {
    await apiJson(`/admin/users/${u._id}/block`, {
      method: "PATCH",
      body: JSON.stringify({ isBlocked: !u.isBlocked }),
    });
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">Users</h1>
      <ul className="mt-8 space-y-2">
        {items.map((u) => (
          <li
            key={u._id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[color:var(--surface-lowest)] px-4 py-3 text-sm"
          >
            <div>
              <p className="font-medium">{u.email}</p>
              <p className="text-[color:var(--on-surface-muted)]">
                {u.name || "—"} · {u.role}
                {u.isBlocked ? " · blocked" : ""}
              </p>
            </div>
            {u.role !== "admin" && (
              <button
                type="button"
                onClick={() => void toggleBlock(u)}
                className="rounded-full border border-[color:var(--outline-variant)] px-4 py-1"
              >
                {u.isBlocked ? "Unblock" : "Block"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
