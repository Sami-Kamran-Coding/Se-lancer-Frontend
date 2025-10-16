"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await register(email, password);
    setLoading(false);
    if (!res.ok) {
      setMessage(res.message || "Registration failed");
      return;
    }
    // After register users typically must verify email
    router.push("/verify-email");
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-semibold mb-4">Register</h2>
      {message && <div className="mb-3 text-sm text-red-600">{message}</div>}
      <form onSubmit={handle} className="space-y-4">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required className="w-full p-2 border rounded" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required minLength={6} className="w-full p-2 border rounded" />
        <button disabled={loading} className="w-full py-2 bg-blue-600 text-white rounded">{loading ? "Registering..." : "Register"}</button>
      </form>
    </div>
  );
}
