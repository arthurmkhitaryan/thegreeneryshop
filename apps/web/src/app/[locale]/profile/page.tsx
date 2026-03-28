"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/auth/Protected";
import { apiJson } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";

export default function ProfilePage() {
  return (
    <Protected>
      <ProfileForm />
    </Protected>
  );
}

function ProfileForm() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiJson("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name }),
      });
      await fetchMe();
      setMsg("Saved");
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <h1 className="font-serif text-3xl text-[color:var(--primary)]">Profile</h1>
      <p className="mt-2 text-sm text-[color:var(--on-surface-muted)]">{user?.email}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          <span className="text-[color:var(--on-surface-muted)]">Display name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border-0 bg-[color:var(--surface-container-low)] px-4 py-3 outline-none ring-1 ring-[color:var(--outline-variant)]/25"
          />
        </label>
        {msg && <p className="text-sm text-[color:var(--secondary)]">{msg}</p>}
        <button
          type="submit"
          className="rounded-full bg-[color:var(--primary)] px-8 py-3 text-sm font-semibold text-white"
        >
          Save
        </button>
      </form>
    </div>
  );
}
