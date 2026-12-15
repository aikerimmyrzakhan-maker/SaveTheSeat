"use client"; // needs useEffect/useState, so it runs in the browser

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

// Copy into apps/web/components/AuthButton.tsx
//
// Use it in a Navbar instead of the "Log in" link:
//   <AuthButton className="...the classes your Log in link had..." light />
//
// className → the style of the "Log in" text (so each Navbar keeps its own look)
// light     → white circle with black letter (for dark/photo backgrounds).
//             Leave it out for a black circle with white letter (cream backgrounds).

type User = { name: string; role: string };

export default function AuthButton({ className = "", light = false }: { className?: string; light?: boolean }) {
  // undefined = still asking the API, null = not logged in, object = logged in
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch(() => setUser(null)); // 401 → not logged in
  }, []);

  // While loading: empty space the same size, so the navbar doesn't "jump"
  if (user === undefined) return <span className="h-10 w-10" />;

  // Not logged in → the normal "Log in", with the style the Navbar gives us
  if (user === null) {
    return <Link href="/login" className={className}>Log in</Link>;
  }

  // Logged in → a circle with the first letter of the name: "Aikerim" → "A"
  const initial = user.name.trim().charAt(0).toUpperCase();
  const colors = light ? "bg-white text-black" : "bg-black text-white";

  return (
    <Link
      href={user.role === "admin" ? "/admin" : "/profile"}
      title={user.name} // shows the full name when you hover
      className={`flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold ${colors}`}
    >
      {initial}
    </Link>
  );
}
