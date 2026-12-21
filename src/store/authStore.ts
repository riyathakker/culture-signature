import { create } from "zustand";
import type { AuthView } from "@/hooks/useAuthForm";

type User = {
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

type AuthStore = {
  isLoggedIn: boolean;
  user: User | null;
  isModalOpen: boolean;
  callbackUrl: string | null;
  /** Open straight onto this view (e.g. "reset-password"); null = the usual login view. */
  initialView: AuthView | null;
  resetToken: string | null;
  login: (user: User) => void;
  logout: () => void;
  openModal: (callbackUrl?: string, options?: { view?: AuthView; resetToken?: string }) => void;
  closeModal: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  isLoggedIn: false,
  user: null,
  isModalOpen: false,
  callbackUrl: null,
  initialView: null,
  resetToken: null,
  login: (user) => set({ isLoggedIn: true, user }),
  logout: () => set({ isLoggedIn: false, user: null }),
  openModal: (callbackUrl, options) =>
    set({ isModalOpen: true, callbackUrl: callbackUrl ?? null, initialView: options?.view ?? null, resetToken: options?.resetToken ?? null }),
  closeModal: () => set({ isModalOpen: false, callbackUrl: null, initialView: null, resetToken: null }),
}));
