"use client";
import React, { useState } from "react";
import { apiFetch } from "../../lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    setMsg(data?.message || (res.ok ? "If registered, check your email." : "Error"));
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Forgot Password</h2>
      {msg && <div className="mb-3 text-sm">{msg}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full p-2 border rounded" />
        <button className="w-full py-2 bg-blue-600 text-white rounded">Send reset link</button>
      </form>
    </div>
  );
}
