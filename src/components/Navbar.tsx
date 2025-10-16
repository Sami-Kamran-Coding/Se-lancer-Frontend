"use client";
import Link from "next/link";
import { useAuth } from "../lib/auth";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-3xl mx-auto flex items-center justify-between p-4">
        <Link href="/">
          <span className="font-semibold">MyApp</span>
        </Link>

        <div className="flex items-center gap-3">
          {!user ? (
            <>
              <Link href="/login" className="text-sm">Login</Link>
              <Link href="/register" className="text-sm">Register</Link>
            </>
          ) : (
            <>
              <Link href="/dashboard" className="text-sm">Dashboard</Link>
              <Link href="/profile" className="text-sm">{user.email}</Link>
              <button onClick={() => logout()} className="text-sm text-red-600">Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
