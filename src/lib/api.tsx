// lib/api.ts
export type ApiOptions = RequestInit & { unauthenticated?: boolean };

// const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "";
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function getAccessToken() {
  return typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
}
function getRefreshToken() {
  return typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
}
function setTokens(accessToken: string | null, refreshToken: string | null) {
  if (typeof window === "undefined") return;
  if (accessToken) localStorage.setItem("accessToken", accessToken);
  else localStorage.removeItem("accessToken");
  if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
  else localStorage.removeItem("refreshToken");
}

async function refreshTokens(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data.accessToken && data.refreshToken) {
      setTokens(data.accessToken, data.refreshToken);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * apiFetch - wrapper to call backend
 * - path: begins with /auth/...
 * - automatically adds Authorization header if accessToken
 * - on 401 will try refresh once and retry request
 */
export async function apiFetch(input: string, options: ApiOptions = {}) {
  const url = input.startsWith("http") ? input : `${API_BASE}${input.startsWith("/") ? "" : "/"}${input}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  if (!options.unauthenticated) {
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401 && !options.unauthenticated) {
    // try refresh
    const ok = await refreshTokens();
    if (ok) {
      // retry original request with new token
      const newToken = getAccessToken();
      if (newToken) headers["Authorization"] = `Bearer ${newToken}`;
      const retry = await fetch(url, { ...options, headers });
      return retry;
    }
  }

  return res;
}

export { getAccessToken, getRefreshToken, setTokens };
