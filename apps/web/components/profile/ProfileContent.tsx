"use client"; // uses useState/useEffect, so it runs in the browser
 
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Great_Vibes } from "next/font/google";
import { api } from "@/lib/api";
 
// Copy into apps/web/components/profile/ProfileContent.tsx (replace the whole file)
// "My orders" section + "Add your details →" button in the cart + Guest list button
// NEW: "Request a change" under each finished order.
// Works for EVERY template: the order brings its template (name, colours) from the API.
// Design: design-ideas/profile-page.png
 
// Handwritten font for the little template previews (same as TemplatesContent)
const script = Great_Vibes({ weight: "400", subsets: ["latin"] });
 
type User = { id: number; email: string; name: string; role: string; created_at?: string };
 
// Same fields as TemplateOut in the API (schemas.py)
type Template = {
  id: number;
  name: string;
  slug: string;
  category: string;
  price_cents: number;
  bg: string;
  color: string;
  bestseller: boolean;
};
 
// Same fields as OrderOut in the API (schemas.py). We only list what we use.
type Order = {
  id: number;
  status: "new" | "in_progress" | "done";
  couple_names: string | null;
  event_date: string | null;       // "2027-06-12"
  website_url: string | null;      // filled in by the admin when the website is ready
  change_request: string | null;   // what the couple asked to change (null = nothing open)
  created_at: string;
  template: Template | null;       // null for a custom website (no template)
};
 
// What each status looks like for the customer
const statusInfo = {
  new: {
    label: "Order received",
    pill: "bg-amber-100 text-amber-800",
    text: "Thank you! We've got your details and will start on your website soon.",
  },
  in_progress: {
    label: "In progress",
    pill: "bg-blue-100 text-blue-800",
    text: "We're building your website. Please wait, you'll see the link here when it's ready.",
  },
  done: {
    label: "Ready",
    pill: "bg-green-100 text-green-800",
    text: "Your website is ready! Share the link with your guests.",
  },
};
 
// The 3 steps of the little progress bar
const steps = ["new", "in_progress", "done"] as const;
 
// "2027-06-12" → "12 June 2027"
function niceDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
 
// 5900 → "€59.00"
function formatPrice(cents: number) {
  return "€" + (cents / 100).toFixed(2);
}
 
// 5900 → "€59" (short version for the cards)
function shortPrice(cents: number) {
  return "€" + Math.round(cents / 100);
}
 
export default function ProfileContent() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [wishlist, setWishlist] = useState<Template[]>([]);
  const [cart, setCart] = useState<Template[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  // Which order has the "Request a change" box open (null = none) + what is typed in it
  const [requestFor, setRequestFor] = useState<number | null>(null);
  const [requestText, setRequestText] = useState("");
 
  // 1. When the page opens: who am I? Then load wishlist + cart at the same time.
  useEffect(() => {
    api("/auth/me")
      .then((me: User) => {
        setUser(me);
        return Promise.all([api("/wishlist"), api("/cart"), api("/orders/mine")]);
      })
      .then(([w, c, o]) => {
        setWishlist(w);
        setCart(c);
        setOrders(o);
      })
      .catch(() => router.push("/login")); // not logged in → login page
  }, [router]);
 
  // 2. Actions. Each one: tell the API, then update what's on the screen.
  async function logout() {
    await api("/auth/logout", { method: "POST" });
    router.push("/login");
  }
 
  async function removeFromWishlist(id: number) {
    await api(`/wishlist/${id}`, { method: "DELETE" });
    setWishlist(wishlist.filter((t) => t.id !== id)); // keep all the others
  }
 
  async function addToCart(t: Template) {
    await api(`/cart/${t.id}`, { method: "POST" });
    setCart([...cart, t]); // add it to the end of the list
  }
 
  async function sendChangeRequest(id: number) {
    const updated: Order = await api(`/orders/${id}/change-request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: requestText }),
    });
    setOrders(orders.map((o) => (o.id === id ? updated : o))); // show the new status
    setRequestFor(null);
    setRequestText("");
  }
 
  async function removeFromCart(id: number) {
    await api(`/cart/${id}`, { method: "DELETE" });
    setCart(cart.filter((t) => t.id !== id));
  }
 
  if (!user) return <p className="bg-[#fff8f2] p-8 pt-32">Loading…</p>;
 
  // 3. Values we calculate from the data
  const initial = user.name.trim().charAt(0).toUpperCase();          // "Aikerim" → "A"
  const total = cart.reduce((sum, t) => sum + t.price_cents, 0);     // add up all prices
  const inCart = (id: number) => cart.some((t) => t.id === id);      // is this template in the cart?
  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : null;
 
  return (
    <section className="bg-[#fff8f2] px-6 pt-32 pb-20 md:px-16 xl:px-20">
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        {/* ============ LEFT: PROFILE CARD ============ */}
        <aside className="h-fit rounded-2xl bg-white p-7">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-black text-4xl font-bold text-white">
            {initial}
          </div>
          <h2 className="mt-4 text-center text-2xl font-bold uppercase">{user.name}</h2>
          <p className="mt-1 text-center text-sm text-stone-500">{user.email}</p>
          {memberSince && (
            <p className="mt-1 text-center text-xs text-stone-400">Member since {memberSince}</p>
          )}
 
          {/* Menu: the first three jump to the sections below (#wishlist, #cart) */}
          <nav className="mt-7 flex flex-col gap-1 border-t border-stone-100 pt-4 text-[15px]">
            <a href="#overview" className="rounded-xl bg-black px-4 py-2.5 font-bold text-white">Overview</a>
            <a href="#wishlist" className="flex justify-between rounded-xl px-4 py-2.5 text-stone-700 hover:bg-stone-100">
              <span>♡ Wishlist</span><span className="text-sm text-stone-400">{wishlist.length}</span>
            </a>
            <a href="#cart" className="flex justify-between rounded-xl px-4 py-2.5 text-stone-700 hover:bg-stone-100">
              <span>Cart</span><span className="text-sm text-stone-400">{cart.length}</span>
            </a>
            <a href="#orders" className="flex justify-between rounded-xl px-4 py-2.5 text-stone-700 hover:bg-stone-100">
              <span>My orders</span><span className="text-sm text-stone-400">{orders.length}</span>
            </a>
            {/* Not built yet → greyed out */}
            <span className="flex justify-between px-4 py-2.5 text-stone-300">
              <span>Account settings</span><span className="text-sm">soon</span>
            </span>
          </nav>
 
          <button
            onClick={logout}
            className="mt-5 w-full rounded-xl border-2 border-black py-2.5 text-sm font-bold hover:bg-black hover:text-white"
          >
            Log out
          </button>
        </aside>
 
        {/* ============ RIGHT: CONTENT ============ */}
        <div id="overview">
          <p className="text-lg text-stone-600">Welcome back, {user.name}</p>
          <h1 className="mt-1 text-5xl font-bold uppercase leading-none xl:text-6xl">My profile</h1>
 
          {/* --- 3 number boxes --- */}
          <div className="mt-8 grid grid-cols-3 gap-5">
            {[
              { n: wishlist.length, label: "Saved templates" },
              { n: cart.length, label: "In your cart" },
              { n: orders.length, label: "Orders" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white px-6 py-5">
                <p className="text-4xl font-bold">{s.n}</p>
                <p className="mt-1 text-sm text-stone-500">{s.label}</p>
              </div>
            ))}
          </div>
 
          {/* --- MY ORDERS (only shown if there is at least one) --- */}
          {orders.length > 0 && (
            <>
              <h3 id="orders" className="mt-12 text-3xl font-bold uppercase">My orders</h3>
              <div className="mt-5 flex flex-col gap-5">
                {orders.map((o) => {
                  const info = statusInfo[o.status];
                  const stepNow = steps.indexOf(o.status); // 0, 1 or 2
 
                  return (
                    <div key={o.id} className="flex flex-col gap-6 rounded-2xl bg-white p-6 md:flex-row">
                      {/* Template preview: colours come from the template, so it works for ANY template */}
                      <div
                        className="flex aspect-[4/5] w-full shrink-0 flex-col items-center justify-center rounded-xl p-3 text-center md:w-36"
                        style={{ background: o.template?.bg ?? "#111", color: o.template?.color ?? "#fff" }}
                      >
                        <small className="text-[10px] uppercase tracking-[0.2em]">Save the date</small>
                        <b className={`${script.className} text-2xl font-normal leading-tight`}>
                          {o.couple_names ?? "Your names"}
                        </b>
                      </div>
 
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm text-stone-500">
                              Order #{o.id} · {niceDate(o.created_at)}
                            </p>
                            <p className="text-xl font-bold uppercase">
                              {o.template ? o.template.name : "Custom website"}
                            </p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-sm font-bold ${info.pill}`}>
                            {info.label}
                          </span>
                        </div>
 
                        <p className="mt-2 text-stone-700">
                          {o.couple_names}
                          {o.event_date && <> · {niceDate(o.event_date)}</>}
                        </p>
 
                        {/* Progress bar: a black line for every step that is reached */}
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {steps.map((s, i) => (
                            <div key={s}>
                              <div className={`h-1.5 rounded-full ${i <= stepNow ? "bg-black" : "bg-stone-200"}`} />
                              <p className={`mt-1 text-xs ${i <= stepNow ? "text-black" : "text-stone-400"}`}>
                                {statusInfo[s].label}
                              </p>
                            </div>
                          ))}
                        </div>
 
                        <p className="mt-4 text-stone-600">{info.text}</p>
 
                        {/* Only when the website is ready AND the admin added the link */}
                        {o.status === "done" && o.website_url && (
                          <div className="mt-4 flex flex-wrap gap-3">
                            <a
                              href={o.website_url}
                              target="_blank"
                              className="rounded-xl bg-black px-5 py-2.5 font-bold text-white hover:bg-stone-800"
                            >
                              Open my website ↗
                            </a>
                            <Link
                              href={`/guests/${o.id}`}
                              className="rounded-xl border-2 border-black px-5 py-2.5 font-bold hover:bg-black hover:text-white"
                            >
                              Guest list
                            </Link>
                            <button
                              onClick={() => setRequestFor(o.id)}
                              className="rounded-xl border-2 border-black px-5 py-2.5 font-bold hover:bg-black hover:text-white"

                            >
                              Request a change
                            </button>
                          </div>
                        )}
 
                        {/* Their open request (until the admin marks it handled) */}
                        {o.change_request && (
                          <div className="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50 p-4">
                            <p className="text-sm font-bold uppercase text-amber-800">Your change request</p>
                            <p className="mt-1 whitespace-pre-line text-stone-700">{o.change_request}</p>
                            <p className="mt-1 text-sm text-stone-500">We&apos;re on it and will update your website soon.</p>
                          </div>
                        )}
 
                        {/* The box to write a request (only for the order whose button was clicked) */}
                        {requestFor === o.id && (
                          <div className="mt-4 rounded-xl bg-stone-50 p-4">
                            <p className="font-bold">What would you like to change?</p>
                            <textarea
                              rows={3}
                              value={requestText}
                              onChange={(e) => setRequestText(e.target.value)}
                              placeholder="e.g. Please change the ceremony time to 15:00"
                              className="mt-2 w-full resize-none rounded-xl border-2 border-stone-300 bg-white px-4 py-3 focus:border-black focus:outline-none"
                            />
                            <div className="mt-3 flex gap-3">
                              <button
                                onClick={() => sendChangeRequest(o.id)}
                                disabled={requestText.trim().length < 3}
                                className="rounded-xl bg-black px-5 py-2.5 font-bold text-white disabled:bg-stone-400"
                              >
                                Send request
                              </button>
                              <button onClick={() => setRequestFor(null)} className="px-3 font-bold underline">
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
 
          {/* --- WISHLIST --- */}
          <div id="wishlist" className="mt-12 flex items-end justify-between">
            <h3 className="text-3xl font-bold uppercase">My wishlist</h3>
            <Link href="/templates" className="border-b-2 border-black pb-0.5 font-bold">
              Browse templates
            </Link>
          </div>
 
          {wishlist.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white p-6 text-stone-500">
              No saved templates yet. Tap the ♡ on a template you like.
            </p>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {wishlist.map((t) => (
                <div key={t.id} className="overflow-hidden rounded-2xl bg-white">
                  {/* little invitation preview in the template's colours */}
                  <div
                    className="relative flex h-52 items-center justify-center"
                    style={{ background: t.bg, color: t.color }}
                  >
                    <div className="absolute inset-x-9 inset-y-4 border" style={{ borderColor: t.color }} />
                    {/* ♥ = remove from wishlist */}
                    <button
                      onClick={() => removeFromWishlist(t.id)}
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-black"
                    >
                      ♥
                    </button>
                    <div className="text-center">
                      <p className="text-[10px] tracking-[0.3em]">SAVE THE DATE</p>
                      <p className={`${script.className} my-1 text-4xl`}>{t.name}</p>
                      <p className="text-[10px] tracking-[0.3em]">14 · 06 · 2027</p>
                    </div>
                  </div>
 
                  <div className="p-4">
                    <p className="text-sm text-stone-500">{t.category}</p>
                    <p className="font-bold uppercase">{t.name}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-xl font-bold">{shortPrice(t.price_cents)}</p>
                      {inCart(t.id) ? (
                        <span className="rounded-xl border-2 border-black px-3 py-1.5 text-xs font-bold">✓ In cart</span>
                      ) : (
                        <button
                          onClick={() => addToCart(t)}
                          className="rounded-xl bg-black px-4 py-2 text-xs font-bold text-white"
                        >
                          Add to cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
 
          {/* --- CART --- */}
          <h3 id="cart" className="mt-12 text-3xl font-bold uppercase">My cart</h3>
 
          {cart.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white p-6 text-stone-500">Your cart is empty.</p>
          ) : (
            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
              {/* list of items */}
              <div className="rounded-2xl bg-white px-6 py-2">
                {cart.map((t) => (
                  <div key={t.id} className="flex items-center gap-4 border-b border-stone-100 py-4 last:border-none">
                    <div
                      className={`${script.className} flex h-20 w-16 items-center justify-center rounded-md text-xl`}
                      style={{ background: t.bg, color: t.color }}
                    >
                      {t.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-stone-500">{t.category}</p>
                      <p className="font-bold uppercase">{t.name}</p>
                    </div>
                    <p className="text-xl font-bold">{shortPrice(t.price_cents)}</p>
                    <Link
                      href={`/order?template=${t.id}`}
                      className="rounded-xl bg-black px-4 py-2 text-sm font-bold text-white hover:bg-stone-800"
                    >
                      Add your details →
                    </Link>
                    <button onClick={() => removeFromCart(t.id)} className="text-sm text-stone-600 underline">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
 
              {/* order summary */}
              <div className="h-fit rounded-2xl bg-white p-6">
                <h4 className="text-lg font-bold uppercase">Order summary</h4>
                {cart.map((t) => (
                  <div key={t.id} className="mt-3 flex justify-between text-stone-700">
                    <span>{t.name}</span>
                    <span>{formatPrice(t.price_cents)}</span>
                  </div>
                ))}
                <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-2xl font-bold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
                {/* Payments come last → disabled for now */}
                <button disabled className="mt-5 w-full rounded-xl bg-stone-300 py-3 font-bold text-stone-600">
                  Checkout
                </button>
                <p className="mt-2 text-center text-xs text-stone-400">Online payment coming soon</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
 