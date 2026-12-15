"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Great_Vibes } from "next/font/google";
import { api } from "@/lib/api";

const script = Great_Vibes({ weight: "400", subsets: ["latin"] });

type Order = {
  id: number;
  couple_names: string | null;
  event_date: string | null;
  rsvp_by: string | null;
  website_url: string | null;
};

type Rsvp = {
  id: number;
  name: string;
  email: string;
  attending: boolean;
  adults: number;
  children: number;
  message: string | null;
  created_at: string;
};

// Words that mean "this message is about food" → we show a "Dietary" tag
const dietWords = ["vegetarian", "vegan", "allerg", "gluten", "lactose", "halal", "kosher", "diet", "nut"];
const isDietary = (m: string) => dietWords.some((w) => m.toLowerCase().includes(w));

const niceDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const shortDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function GuestListContent({ orderId }: { orderId: number }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [tab, setTab] = useState<"all" | "yes" | "no">("all");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  // 1. Load my orders (to find this one) + its RSVPs
  useEffect(() => {
    Promise.all([api("/orders/mine"), api(`/orders/${orderId}/rsvps`)])
      .then(([orders, r]: [Order[], Rsvp[]]) => {
        const found = orders.find((o) => o.id === orderId);
        if (!found) return router.push("/profile"); // not my order
        setOrder(found);
        setRsvps(r);
      })
      .catch(() => router.push("/login"));
  }, [orderId, router]);

  if (!order) return <p className="p-8 pt-32">Loading…</p>;

  // 2. Numbers. reduce() adds up one field over the whole list.
  const coming = rsvps.filter((r) => r.attending);
  const notComing = rsvps.filter((r) => !r.attending);
  const adults = coming.reduce((sum, r) => sum + r.adults, 0);
  const kids = coming.reduce((sum, r) => sum + r.children, 0);
  const withMessage = rsvps.filter((r) => r.message);

  // 3. Which rows to show: tab + search
  const visible = rsvps.filter(
    (r) =>
      (tab === "all" || (tab === "yes" ? r.attending : !r.attending)) &&
      r.name.toLowerCase().includes(search.toLowerCase())
  );

  // The full link guests open, e.g. http://localhost:3000/i/lena-jonas
    const url = order.website_url;
    const fullLink = !url ? null : url.startsWith("http") ? url : window.location.origin + url;

  async function copyLink() {
    if (!fullLink) return;
    await navigator.clipboard.writeText(fullLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // back to "Copy link" after 2 seconds
  }

  // 4. Download as CSV (opens in Excel). We build the text and let the browser save it.
  function downloadCsv() {
    const rows = [
      ["Name", "Email", "Coming", "Adults", "Kids", "Message", "Date"],
      ...rsvps.map((r) => [
        r.name, r.email, r.attending ? "yes" : "no", r.adults, r.children, r.message ?? "", shortDate(r.created_at),
      ]),
    ];
    // put every value in "quotes" so commas inside a message don't break the columns
    const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "guest-list.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const tabClass = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm ${on ? "border-black bg-black text-white" : "border-stone-300 bg-white"}`;

  return (
    <section className="px-6 pt-32 pb-20 md:px-14 xl:px-20">
      <Link href="/profile" className="text-stone-500 hover:text-black">← Back to my profile</Link>

      {/* ---------- TITLE ROW ---------- */}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-5xl font-bold uppercase leading-none xl:text-6xl">Your guest list</h1>
          <p className="mt-3 text-lg text-stone-600">
            <span className={`${script.className} text-3xl text-black`}>{order.couple_names}</span>
            {order.event_date && <> · {niceDate(order.event_date)}</>}
            {order.rsvp_by && <> · RSVP by {niceDate(order.rsvp_by)}</>}
          </p>
        </div>
        <div className="flex gap-3">
          {order.website_url && (
            <a href={order.website_url} target="_blank" className="rounded-xl border-2 border-black bg-white px-5 py-3 font-bold">
              View my invitation ↗
            </a>
          )}
          <button onClick={downloadCsv} className="rounded-xl bg-black px-5 py-3 font-bold text-white hover:bg-stone-800">
            Download list (CSV)
          </button>
        </div>
      </div>

      {/* ---------- 5 NUMBER BOXES ---------- */}
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="col-span-2 bg-black p-6 text-white lg:col-span-1">
          <p className="text-xs uppercase tracking-widest text-stone-400">Guests coming</p>
          <p className="mt-1 text-5xl font-bold">{adults + kids}</p>
          <p className="text-sm text-stone-300">{adults} adults + {kids} kids</p>
        </div>
        {[
          { label: "Answers", n: rsvps.length, sub: "RSVP forms received" },
          { label: "Adults", n: adults, sub: "incl. +1s" },
          { label: "Kids", n: kids, sub: "children" },
          { label: "Not coming", n: notComing.length, sub: "declined" },
        ].map((s) => (
          <div key={s.label} className="bg-white p-6">
            <p className="text-xs uppercase tracking-widest text-stone-400">{s.label}</p>
            <p className="mt-1 text-5xl font-bold">{s.n}</p>
            <p className="text-sm text-stone-500">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[2fr_1fr]">
        {/* ---------- TABLE ---------- */}
        <div className="overflow-x-auto bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button onClick={() => setTab("all")} className={tabClass(tab === "all")}>All ({rsvps.length})</button>
              <button onClick={() => setTab("yes")} className={tabClass(tab === "yes")}>Coming ({coming.length})</button>
              <button onClick={() => setTab("no")} className={tabClass(tab === "no")}>Not coming ({notComing.length})</button>
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="⌕ Search a name…"
              className="w-60 rounded-xl border-2 border-black px-4 py-2 text-sm outline-none"
            />
          </div>

          {visible.length === 0 ? (
            <p className="py-10 text-center text-stone-500">
              {rsvps.length === 0 ? "No answers yet. Share your invitation link with your guests!" : "Nobody found."}
            </p>
          ) : (
            <table className="mt-5 w-full text-left">
              <thead>
                <tr className="border-b-2 border-black text-xs uppercase tracking-wider text-stone-400">
                  <th className="px-2 py-3 font-normal">Guest</th>
                  <th className="px-2 py-3 font-normal">Answer</th>
                  <th className="px-2 py-3 text-center font-normal">Adults</th>
                  <th className="px-2 py-3 text-center font-normal">Kids</th>
                  <th className="px-2 py-3 font-normal">Message</th>
                  <th className="px-2 py-3 font-normal">Date</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id} className="border-b border-stone-100 align-top">
                    <td className="px-2 py-4">
                      <p className="font-bold">{r.name}</p>
                      <p className="text-sm text-stone-500">{r.email}</p>
                    </td>
                    <td className="px-2 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${r.attending ? "bg-green-100 text-green-800" : "bg-rose-100 text-rose-700"}`}>
                        {r.attending ? "Coming" : "Not coming"}
                      </span>
                    </td>
                    <td className="px-2 py-4 text-center font-bold">{r.attending ? r.adults : "–"}</td>
                    <td className="px-2 py-4 text-center font-bold">{r.attending ? r.children : "–"}</td>
                    <td className="max-w-52 truncate px-2 py-4" title={r.message ?? ""}>
                      {r.message ? <>✉ {r.message}</> : <span className="text-stone-300">—</span>}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap">{shortDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ---------- RIGHT: MESSAGES + SHARE ---------- */}
        <div className="flex flex-col gap-6">
          <div className="bg-white p-6">
            <h2 className="text-2xl font-bold uppercase">Messages</h2>
            {withMessage.length === 0 && <p className="mt-3 text-stone-500">No messages yet.</p>}
            {withMessage.map((r) => (
              <div key={r.id} className="border-b border-stone-100 py-4 last:border-none">
                <p className="italic leading-relaxed">“{r.message}”</p>
                <p className="mt-2 text-sm text-stone-500">
                  {r.name} · {shortDate(r.created_at)}
                  {isDietary(r.message!) && (
                    <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">Dietary</span>
                  )}
                </p>
              </div>
            ))}
          </div>

          {fullLink && (
            <div className="bg-black p-6 text-white">
              <p className="text-xs uppercase tracking-widest text-stone-400">Share your invitation</p>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-stone-800 px-4 py-3">
                <span className="truncate text-sm">{fullLink}</span>
                <button onClick={copyLink} className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-sm font-bold text-black">
                  {copied ? "✓ Copied" : "Copy link"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}