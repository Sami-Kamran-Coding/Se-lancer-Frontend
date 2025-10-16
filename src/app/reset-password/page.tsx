"use client";
import React, { useState } from "react";
import { apiFetch } from "../../lib/api";
import { useSearchParams, useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tokenFromQuery = searchParams.get("token") || "";
  const [token, setToken] = useState(tokenFromQuery);
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ resetToken: token, newPassword: pw }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(data?.message || "Reset failed");
      return;
    }
    setMsg("Password reset successful. Redirecting to login...");
    setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Reset Password</h2>
      {msg && <div className="mb-3 text-sm">{msg}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset token (from email)" className="w-full p-2 border rounded" />
        <input value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password" type="password" className="w-full p-2 border rounded" />
        <button className="w-full py-2 bg-blue-600 text-white rounded">Reset Password</button>
      </form>
    </div>
  );
}
