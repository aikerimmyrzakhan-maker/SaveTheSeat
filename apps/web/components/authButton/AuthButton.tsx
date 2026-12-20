"use client"; // needs useState/useEffect and clicks, so it runs in the browser

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

// Copy into apps/web/components/AuthButton.tsx (REPLACE the whole file)
//
// Same props as before, so you do NOT need to change any Navbar:
//   <AuthButton className="...the classes your Log in link had..." light />
//
// What is NEW:
//   Before: the round letter was a <Link> that took you to /profile or /admin.
//   Now:    the round letter is a <button>. Clicking it opens a small white card
//           (a "dropdown") with the menu that used to be in the page's sidebar.
//           Customers see their menu, admins see the admin menu.
//
// Design: design-ideas/profile-menu-dropdown.png

type User = { name: string; email: string; role: string };

// One line in the menu: text, where it goes, and an optional number/badge on the right
type MenuItem = { label: string; href: string; count?: number; badge?: string };

export default function AuthButton({ className = "", light = false }: { className?: string; light?: boolean }) {
  const router = useRouter();

  // undefined = still asking the API, null = not logged in, object = logged in
  const [user, setUser] = useState<User | null | undefined>(undefined);

  // NEW: is the dropdown open?
  const [open, setOpen] = useState(false);

  // NEW: the numbers shown in the menu (wishlist 4, cart 2, "1 new" ...)
  const [counts, setCounts] = useState<Record<string, number>>({});

  // NEW: a "ref" is a way to point at a real HTML element on the page.
  // We point it at the wrapper <div> around the button + dropdown,
  // so later we can ask "was this click inside the menu or outside it?"
  const boxRef = useRef<HTMLDivElement>(null);

  // 1. When the navbar appears: who is logged in? (same as before)
  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch(() => setUser(null)); // 401 → not logged in
  }, []);

  // 2. NEW: while the menu is open, close it when the user
  //    clicks anywhere outside it, or presses the Esc key.
  useEffect(() => {
    if (!open) return; // menu closed → nothing to listen for

    function onClick(e: MouseEvent) {
      // contains() → true if the clicked element is inside our wrapper div
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    // This "cleanup" runs when the menu closes: stop listening, or the
    // listeners would pile up every time you open the menu.
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 3. NEW: load the numbers only when the menu is opened (not on every page load).
  //    These are the SAME API calls your ProfileContent / AdminContent already use.
  useEffect(() => {
    if (!open || !user) return;

    if (user.role === "admin") {
      Promise.all([api("/admin/orders"), api("/admin/questions"), api("/admin/users")])
        .then(([orders, questions, users]) =>
          setCounts({
            newOrders: orders.filter((o: { status: string }) => o.status === "new").length,
            openQuestions: questions.filter((q: { answered: boolean }) => !q.answered).length,
            customers: users.filter((u: User) => u.role === "user").length,
          })
        )
        .catch(() => {}); // if it fails, the menu just shows no numbers
    } else {
      Promise.all([api("/wishlist"), api("/cart"), api("/orders/mine")])
        .then(([wishlist, cart, orders]) =>
          setCounts({ wishlist: wishlist.length, cart: cart.length, orders: orders.length })
        )
        .catch(() => {});
    }
  }, [open, user]);

  // 4. NEW: Log out lives here now (it moved out of the page sidebar)
  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setOpen(false);
    setUser(null);
    router.push("/login");
  }

  // While loading: empty space the same size, so the navbar doesn't "jump"
  if (user === undefined) return <span className="h-10 w-10" />;

  // Not logged in → the normal "Log in" (same as before)
  if (user === null) {
    return <Link href="/login" className={className}>Log in</Link>;
  }

  const isAdmin = user.role === "admin";
  const initial = user.name.trim().charAt(0).toUpperCase(); // "Aikerim" → "A"
  const colors = light ? "bg-white text-black" : "bg-black text-white";

  // 5. NEW: the two menus. Same items as the old sidebars.
  //    "/profile#wishlist" = go to the profile page AND jump to the section with id="wishlist".
  const items: MenuItem[] = isAdmin
    ? [
        { label: "Overview", href: "/admin#overview" },
        { label: "Orders", href: "/admin#orders", badge: counts.newOrders ? `${counts.newOrders} new` : undefined },
        { label: "Questions", href: "/admin#questions", badge: counts.openQuestions ? `${counts.openQuestions}` : undefined },
        { label: "Customers", href: "/admin#overview", count: counts.customers },
      ]
    : [
        { label: "Overview", href: "/profile#overview" },
        { label: "♡ Wishlist", href: "/profile#wishlist", count: counts.wishlist },
        { label: "Cart", href: "/profile#cart", count: counts.cart },
        { label: "My orders", href: "/profile#orders", count: counts.orders },
      ];

  return (
    // "relative" → the dropdown inside (which is "absolute") is placed
    // relative to THIS div, i.e. right under the round letter.
    <div ref={boxRef} className="relative">
      {/* The round letter. Now a <button>: click toggles open ↔ closed */}
      <button
        onClick={() => setOpen(!open)}
        title={user.name}
        aria-expanded={open} // tells screen readers if the menu is open
        className={`flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold ${colors} ${
          open ? "ring-2 ring-black/20 ring-offset-2" : "" /* small ring while open */
        }`}
      >
        {initial}
      </button>

      {/* {open && (...)} → only draw the card when open is true */}
      {open && (
        <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl bg-white p-2.5 text-left text-black shadow-2xl">
          {/* Top: letter + name + email (customer) or "Admin" */}
          <div className="flex items-center gap-3 border-b border-stone-100 px-2.5 pb-3.5 pt-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black text-xl font-bold text-white">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold uppercase">{user.name}</p>
              <p className="truncate text-xs text-stone-500">{isAdmin ? "Admin" : user.email}</p>
            </div>
          </div>

          {/* The menu lines. .map() turns each item into a <Link> */}
          <nav className="flex flex-col gap-0.5 pt-1.5 text-[15px]">
            {items.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)} // close the menu after choosing
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-stone-700 hover:bg-stone-100"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{item.badge}</span>
                )}
                {item.count !== undefined && <span className="text-sm text-stone-400">{item.count}</span>}
              </Link>
            ))}

            {/* Customers only: not built yet → greyed out, like before */}
            {!isAdmin && (
              <span className="flex justify-between px-3 py-2.5 text-stone-300">
                <span>Account settings</span>
                <span className="text-sm">soon</span>
              </span>
            )}
          </nav>

          <div className="mt-2 border-t border-stone-100 pt-2.5">
            <button
              onClick={logout}
              className="w-full rounded-xl border-2 border-black py-2.5 text-sm font-bold hover:bg-black hover:text-white"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
