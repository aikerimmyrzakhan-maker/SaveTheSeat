"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

// Copy into apps/web/app/register/page.tsx
export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");          // NEW: the API needs a name
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      // 1. create the account (role is always "user", the API decides that)
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      });
      // 2. register does NOT set the cookie, so log in right away
      await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      // 3. a new account is never an admin → always the profile
      router.push("/profile");
    } catch (err) {
      setError((err as Error).message);   // e.g. "Email already registered"
    }
  }

  return (
    <main className="min-h-screen bg-[#fff8f2] flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold uppercase">Create account</h1>

        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border rounded-xl px-3 py-2"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border rounded-xl px-3 py-2"
        />

        <input
          type="password"
          placeholder="Password (at least 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}                      // same rule as the API
          className="w-full border rounded-xl px-3 py-2"
        />

        {error && <p className="text-red-600">{error}</p>}
        <button className="w-full bg-black text-white rounded-xl py-2">Create account</button>

        <p className="text-sm text-center">
          Already have an account?{" "}
          <Link href="/login" className="underline">Log in</Link>
        </p>
      </form>
    </main>
  );
}
