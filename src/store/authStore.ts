import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "../lib/authApi";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  pendingVerificationEmail: string | null;
  pendingFullName: string | null;
  isAuthenticated: boolean;
  setAuth: (payload: {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
  }) => void;
  clearAuth: () => void;
  setPendingVerificationEmail: (email: string | null) => void;
  setPendingFullName: (name: string | null) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      pendingVerificationEmail: null,
      pendingFullName: null,
      isAuthenticated: false,
      setAuth: ({ accessToken, refreshToken, user }) =>
        set((state) => ({
          accessToken,
          refreshToken,
          user: {
            ...user,
            full_name:
              user.full_name ||
              (user as any)?.name ||
              state.pendingFullName ||
              "",
          },
          isAuthenticated: true,
        })),
      clearAuth: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          pendingFullName: null,
              isAuthenticated: false,
        }),
      setPendingVerificationEmail: (email) =>
        set({ pendingVerificationEmail: email }),
      setPendingFullName: (name) => set({ pendingFullName: name }),
    }),
    {
      name: "medbook-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        pendingFullName: state.pendingFullName,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
