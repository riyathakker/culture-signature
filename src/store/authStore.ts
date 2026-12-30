import { create } from "zustand";
import type { AuthView } from "@/hooks/useAuthForm";

type AuthStore = {
  isModalOpen: boolean;
  callbackUrl: string | null;
  /** Open straight onto this view (e.g. "reset-password"); null = the usual login view. */
  initialView: AuthView | null;
  resetToken: string | null;
  openModal: (callbackUrl?: string, options?: { view?: AuthView; resetToken?: string }) => void;
  closeModal: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  isModalOpen: false,
  callbackUrl: null,
  initialView: null,
  resetToken: null,
  openModal: (callbackUrl, options) =>
    set({ isModalOpen: true, callbackUrl: callbackUrl ?? null, initialView: options?.view ?? null, resetToken: options?.resetToken ?? null }),
  closeModal: () => set({ isModalOpen: false, callbackUrl: null, initialView: null, resetToken: null }),
}));
