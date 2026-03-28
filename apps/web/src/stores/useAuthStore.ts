"use client";

import { create } from "zustand";
import { apiJson } from "@/lib/api";
import { clearTokens, getAccessToken } from "@/lib/session";

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  role: string;
};

type AuthState = {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  fetchMe: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  fetchMe: async () => {
    try {
      if (!getAccessToken()) {
        set({ user: null, loading: false });
        return;
      }
      const u = await apiJson<AuthUser | null>("/auth/me");
      set({ user: u, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  logout: async () => {
    try {
      await apiJson("/auth/logout", { method: "POST" });
    } catch {
      /* still clear client */
    }
    clearTokens();
    set({ user: null });
  },
}));
