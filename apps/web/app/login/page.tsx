"use client";
 
import { useEffect, useState } from "react";   // STEP 2: added useEffect
import Link from "next/link";                   // STEP 1: new import
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
 
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
 
  // STEP 2 (optional): already logged in? Then skip the form.
  useEffect(() => {
    api("/auth/me")
      .then((me) => router.push(me.role === "admin" ? "/admin" : "/profile"))
      .catch(() => {}); // not logged in → just stay on the login page
  }, [router]);
 
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();            // stop the browser reloading the page
    setError(null);
    try {
      const user = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push(user.role === "admin" ? "/admin" : "/profile");
    } catch (err) {
      setError((err as Error).message);
    }
  }
 
  return (
    <main className="min-h-screen bg-[#fff8f2] flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold uppercase">Log in</h1>
 
        {/* NEW: the email box. Whatever you type goes into the "email" state. */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border rounded-xl px-3 py-2"
        />
 
        {/* NEW: the password box. type="password" shows dots instead of letters. */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border rounded-xl px-3 py-2"
        />
 
        {error && <p className="text-red-600">{error}</p>}
        <button className="w-full bg-black text-white rounded-xl py-2">Log in</button>
 
        {/* STEP 1: link to the register page */}
        <p className="text-sm text-center">
          No account yet?{" "}
          <Link href="/register" className="underline">Create one</Link>
        </p>
      </form>
    </main>
  );
}
 