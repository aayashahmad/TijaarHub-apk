import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { authApi } from "@/services/api";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isHydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isHydrated: false,

  login: async (email, password) => {
    set({ isLoading: true });
    const { data } = await authApi.login(email, password);
    await SecureStore.setItemAsync("access_token", data.access_token);
    await SecureStore.setItemAsync("refresh_token", data.refresh_token);
    const me = await authApi.me();
    set({ user: me.data, isLoading: false });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("access_token");
    await SecureStore.deleteItemAsync("refresh_token");
    set({ user: null });
  },

  fetchMe: async () => {
    try {
      const { data } = await authApi.me();
      set({ user: data });
    } catch {
      set({ user: null });
    }
  },

  hydrate: async () => {
    const token = await SecureStore.getItemAsync("access_token");
    if (token) {
      try {
        const { data } = await authApi.me();
        set({ user: data });
      } catch {
        set({ user: null });
      }
    }
    set({ isHydrated: true });
  },
}));
