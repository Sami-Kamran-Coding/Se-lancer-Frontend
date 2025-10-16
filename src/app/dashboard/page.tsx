"use client";
import React, { useEffect } from "react";
import { useAuth } from "../../lib/auth";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <div className="text-center mt-8">Loading...</div>;
  }

  return (
    <div className="bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-semibold">Welcome, {user.email}</h1>
      <p className="mt-3">This is a protected dashboard page.</p>
    </div>
  );
}
