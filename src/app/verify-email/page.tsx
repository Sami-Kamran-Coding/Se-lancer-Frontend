"use client";
import React, { useState } from "react";
import { apiFetch } from "../../lib/api";
import { useRouter } from "next/navigation";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await apiFetch("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ email, verificationCode: code }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(data?.message || "Verification failed");
      return;
    }
    setMsg("Email verified. You can now login.");
    setTimeout(() => router.push("/login"), 1200);
  }

  async function resend(e: React.MouseEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await apiFetch("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
      unauthenticated: true,
    });
    const data = await res.json().catch(() => ({}));
    setMsg(data?.message || (res.ok ? "Sent" : "Error"));
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Verify Email</h2>
      {msg && <div className="text-sm mb-3">{msg}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full p-2 border rounded" />
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" className="w-full p-2 border rounded" />
        <button className="w-full py-2 bg-blue-600 text-white rounded">Verify</button>
      </form>
      <div className="mt-3 text-sm">
        <button onClick={resend} className="text-blue-600">Resend code</button>
      </div>
    </div>
  );
}
