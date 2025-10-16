"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tmpToken, setTmpToken] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setMessage(res.message || "Login failed");
      return;
    }
    if (res.requires2FA) {
      setTmpToken(res.tempToken || null);
      setMessage("2FA required. Enter code.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-semibold mb-4">Login</h2>
      {message && <div className="mb-3 text-sm text-red-600">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required className="w-full p-2 border rounded" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required className="w-full p-2 border rounded" />
        <button disabled={loading} className="w-full py-2 bg-blue-600 text-white rounded">{loading ? "Logging..." : "Login"}</button>
      </form>

      <div className="mt-4 text-sm">
        <a href="/forgot-password" className="text-blue-600">Forgot password?</a>
      </div>

      {tmpToken && <TwoFAVerify email={email} tempToken={tmpToken} />}
    </div>
  );
}

function TwoFAVerify({ email, tempToken }: { email: string; tempToken: string }) {
  const { verify2FA } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit2fa(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await verify2FA(email, code, tempToken);
    setLoading(false);
    if (!res.ok) {
      setError(res.message || "Invalid code");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <form onSubmit={submit2fa} className="mt-4 space-y-2">
      <div className="text-sm">Enter 2FA code</div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <input value={code} onChange={(e) => setCode(e.target.value)} className="w-full p-2 border rounded" />
      <button disabled={loading} className="w-full py-2 bg-green-600 text-white rounded">{loading ? "Verifying..." : "Verify 2FA"}</button>
    </form>
  );
}
