"use client"; // uses useState/useEffect, so it runs in the browser
 
// Copy into apps/web/components/templates/TemplatesContent.tsx (replace the old one)
//
// WHAT'S NEW compared to your old version:
//   1. The cards now come from the DATABASE (GET /templates), not a list in this file.
//   2. Each card has a ♥ button (wishlist) and an "Add to cart" button.
//   3. If you're not logged in and click ♥ or cart → you go to the login page.
//   4. "Preview" opens /templates/<slug>, so Midnight Satin opens your real invitation.
 
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Great_Vibes } from "next/font/google";
import { api } from "@/lib/api";
import CartPopup from "@/components/templates/CartPopup";
 
const script = Great_Vibes({ weight: "400", subsets: ["latin"] });
 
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
 
// The couple names shown on each little preview card.
// (The database doesn't have this field, so we keep it here. Unknown slug → template name.)
const previewNames: Record<string, string> = {
  "olive-garden": "Anna & Luka",
  "blush-peony": "Mia & Jan",
  "little-star": "Emma",
  "golden-hour": "Sara & Marko",
  "sweet-sixteen": "Lea",
  "classic-ivory": "Nina & Petar",
  "silver-years": "25 years",
  "lavender-field": "Iva & Tom",
  "midnight-satin": "Lena & Jonas",
  "botanical-oval": "Lea & Martin",
};
 
// Templates that have a real photo for the card background (from public/)
const previewImages: Record<string, { src: string; dark: boolean }> = {
  "midnight-satin": { src: "/invite/satin.jpg", dark: true },
  "botanical-oval": { src: "/invite/botanical-card.jpg", dark: false },
};
 
// 5900 → "€59"
function shortPrice(cents: number) {
  return "€" + Math.round(cents / 100);
}
 
export default function TemplatesContent() {
  const router = useRouter();
 
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);
  // We only need to know WHICH templates are in the wishlist/cart → keep their ids
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [cartIds, setCartIds] = useState<number[]>([]);
  const [justAdded, setJustAdded] = useState<Template | null>(null);
 
  const [selected, setSelected] = useState("All");
  const [search, setSearch] = useState("");
 
  // 1. When the page opens
  useEffect(() => {
    const featured = ["midnight-satin", "botanical-oval"];
    api("/templates").then((list: Template[]) =>
      setTemplates([
        ...list.filter((t) => featured.includes(t.slug)),
        ...list.filter((t) => !featured.includes(t.slug)),
      ])
    );
 
    // b) if logged in, also load wishlist + cart. If not logged in, /auth/me fails → catch.
    api("/auth/me")
      .then(() => {
        setLoggedIn(true);
        return Promise.all([api("/wishlist"), api("/cart")]);
      })
      .then(([w, c]: [Template[], Template[]]) => {
        setWishlistIds(w.map((t) => t.id));
        setCartIds(c.map((t) => t.id));
      })
      .catch(() => setLoggedIn(false));
  }, []);
 
  // 2. ♥ button: add if not there, remove if already there
  async function toggleWishlist(id: number) {
    if (!loggedIn) return router.push("/login");
 
    if (wishlistIds.includes(id)) {
      await api(`/wishlist/${id}`, { method: "DELETE" });
      setWishlistIds(wishlistIds.filter((x) => x !== id));
    } else {
      await api(`/wishlist/${id}`, { method: "POST" });
      setWishlistIds([...wishlistIds, id]);
    }
  }
 
  // 3. Cart button: same idea
 async function toggleCart(t: Template) {
  if (!loggedIn) return router.push("/login");   // not logged in → login page, no popup

  if (cartIds.includes(t.id)) {
    await api(`/cart/${t.id}`, { method: "DELETE" });
    setCartIds(cartIds.filter((x) => x !== t.id));
    setJustAdded(null);                           // removed → hide popup if it was open
  } else {
    await api(`/cart/${t.id}`, { method: "POST" });
    setCartIds([...cartIds, t.id]);
    setJustAdded(t);                              // NEW: show the popup
  }
}
 
  // 4. Chips: count the templates in each category (no more fake numbers)
  const names = ["All", "Wedding", "Baptism", "Birthday", "Engagement", "Anniversary"];
  const categories = names.map((name) => ({
    name,
    count: name === "All" ? templates.length : templates.filter((t) => t.category === name).length,
  }));
 
  const visible = templates.filter(
    (t) =>
      (selected === "All" || t.category === selected) &&
      t.name.toLowerCase().includes(search.toLowerCase())
  );
 
  return (
    <section className="bg-[#fff8f2] px-6 pt-32 pb-20 md:px-16 xl:px-32">
      {/* HEADING (same as before) */}
      <p className="text-center text-lg text-stone-600 xl:text-xl">
        Weddings, baptisms, birthdays and more
      </p>
      <h1 className="mx-auto mt-2 max-w-5xl text-center text-5xl font-bold uppercase leading-none text-black xl:text-7xl">
        Explore our ready templates for any event
      </h1>
 
      {/* SEARCH BAR (same as before) */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mx-auto mt-10 flex max-w-3xl items-center gap-3 rounded-xl border-2 border-black bg-white py-1.5 pr-1.5 pl-5"
      >
        <span className="text-xl">⌕</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates, e.g. floral, minimal, gold"
          className="flex-1 bg-transparent py-2.5 text-lg outline-none"
        />
        <button className="rounded-lg bg-black px-6 py-3 font-bold text-white hover:bg-stone-800">
          Search
        </button>
      </form>
 
      {/* CATEGORY CHIPS (counts now real) */}
      <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-2.5">
        {categories.map((c) => (
          <button
            key={c.name}
            onClick={() => setSelected(c.name)}
            className={`rounded-full border px-5 py-2.5 ${
              selected === c.name
                ? "border-black bg-black text-white"
                : "border-stone-300 bg-white text-stone-900 hover:border-black"
            }`}
          >
            {c.name} <span className="opacity-60">({c.count})</span>
          </button>
        ))}
      </div>
 
      {/* TITLE ROW (same as before) */}
      <div className="mt-20 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold uppercase leading-none text-black xl:text-5xl">
            Bestseller designs
          </h2>
          <p className="mt-2 text-stone-600">Our couples&apos; favourites this month</p>
        </div>
        <Link href="/templates/all" className="border-b-2 border-black font-bold">
          See all templates
        </Link>
      </div>
 
      {/* GRID */}
      <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((t) => {
          const inWishlist = wishlistIds.includes(t.id);
          const inCart = cartIds.includes(t.id);
          const image = previewImages[t.slug];
 
          return (
            <div key={t.id} className="flex flex-col bg-white">
              {/* Preview. If there's a photo, use it as background; otherwise the colour. */}
              <div
                className="relative aspect-[4/5] bg-cover bg-center p-6"
                style={{
                  backgroundColor: t.bg,
                                    
                  color: image?.dark ? "#f4f0e6" : t.color,
                  backgroundImage: image
                    ? image.dark
                      ? `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${image.src})`
                      : `url(${image.src})`
                    : undefined,
                }}
              >
                {t.bestseller && (
                  <span className="absolute top-3 left-3 z-10 bg-black px-2.5 py-1 text-xs font-bold uppercase text-white">
                    Bestseller
                  </span>
                )}
 
                {/* ♥ WISHLIST BUTTON: filled red when saved */}
                <button
                  onClick={() => toggleWishlist(t.id)}
                  aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                  className={`absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow hover:scale-110 ${
                    inWishlist ? "text-red-500" : "text-black"
                  }`}
                >
                  {inWishlist ? "♥" : "♡"}
                </button>
 
                <div className="flex h-full flex-col items-center justify-center gap-1.5 border border-current p-3 text-center">
                  <small className="text-xs uppercase tracking-[0.2em]">
                    {t.category === "Wedding" || t.category === "Engagement"
                      ? "Save the date"
                      : "You are invited"}
                  </small>
                  <b className={`${script.className} text-4xl font-normal leading-tight`}>
                    {previewNames[t.slug] ?? t.name}
                  </b>
                  <small className="text-xs tracking-[0.2em]">14 · 06 · 2027</small>
                </div>
              </div>
 
              {/* TEXT PART */}
              <div className="flex flex-1 flex-col p-5">
                <span className="text-sm text-stone-500">{t.category}</span>
                <p className="text-lg font-bold uppercase text-black">{t.name}</p>
                <span className="mt-1 text-2xl font-bold text-black">{shortPrice(t.price_cents)}</span>
 
                {/* Two buttons at the bottom: Preview + Cart */}
                <div className="mt-auto flex gap-2 pt-4">
                  <Link
                    href={`/templates/${t.slug}`}
                    className="flex-1 rounded-lg border-2 border-black px-3 py-2 text-center text-sm font-bold hover:bg-black hover:text-white"
                  >
                    Preview
                  </Link>
                  <button
                    onClick={() => toggleCart(t)}
                    className={`flex-1 rounded-lg border-2 border-black px-3 py-2 text-sm font-bold ${
                      inCart ? "bg-white text-black" : "bg-black text-white hover:bg-stone-800"
                    }`}
                  >
                    {inCart ? "✓ In cart" : "Add to cart"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
 
      {visible.length === 0 && (
        <p className="mt-10 text-center text-lg text-stone-600">
          {templates.length === 0 ? "Loading templates…" : "No templates found. Try another word or category."}
        </p>
      )}

    {justAdded && (
        <CartPopup
          key={justAdded.id}
          template={justAdded}
         image={previewImages[justAdded.slug]?.src}
          onClose={() => setJustAdded(null)}
        />
      )}
    </section>
  );
}
 