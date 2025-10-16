"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, setTokens, getAccessToken } from "./api";

type User = { id: string; email: string; roles?: string[]; isTwoFactorEnabled?: boolean } | null;

type AuthContextType = {
  user: User;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; requires2FA?: boolean; tempToken?: string; message?: string }>;
  verify2FA: (email: string, code: string, tempToken: string) => Promise<{ ok: boolean; message?: string }>;
  register: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    setLoading(true);
    try {
      const token = getAccessToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      // call /auth/me
      const res = await apiFetch("/auth/me");
      if (!res.ok) {
        setUser(null);
      } else {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(email: string, password: string) {
    const res = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data?.message || "Login failed" };
    if (data.requires2FA) {
      return { ok: true, requires2FA: true, tempToken: data.tempToken, message: data.message };
    }
    if (data.accessToken && data.refreshToken) {
      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      return { ok: true };
    }
    return { ok: false, message: "Unexpected login response" };
  }

  async function verify2FA(email: string, code: string, tempToken: string) {
    const res = await apiFetch("/auth/verify-2fa", {
      method: "POST",
      body: JSON.stringify({ email, twoFactorCode: code, tempToken }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data?.message || "2FA failed" };
    if (data.accessToken && data.refreshToken) {
      setTokens(data.accessToken, data.refreshToken);
      await refreshUser();
      return { ok: true };
    }
    return { ok: false, message: "Unexpected 2FA response" };
  }

  async function register(email: string, password: string) {
    const res = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: data?.message || "Register failed" };
    return { ok: true, message: data.message };
  }

  async function logout() {
    try {
      // call logout endpoint with refreshToken (from localStorage)
      const refreshToken = typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
      await apiFetch("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      }).catch(() => {});

    } catch {}
    setTokens(null, null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, verify2FA, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const c = useContext(AuthContext);
  if (!c) throw new Error("useAuth must be used within AuthProvider");
  return c;
}
