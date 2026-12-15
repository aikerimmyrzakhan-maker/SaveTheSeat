"use client"; // uses useState/useEffect, so it runs in the browser
 
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Great_Vibes } from "next/font/google";
import { api } from "@/lib/api";
import OrderDetails, { type Order } from "@/components/admin/OrderDetails";
 
// Copy into apps/web/components/admin/AdminContent.tsx (replace the whole file)
// Click an order row → OrderDetails panel opens (all details + status + website link)
// NEW: orange "Change request" label on orders where the couple asked for a change
// Design: design-ideas/admin-page.png
 
const script = Great_Vibes({ weight: "400", subsets: ["latin"] });
 
// ---------- Types (same fields as the API schemas) ----------
type User = { id: number; email: string; name: string; role: string };
// (the Order type now lives in OrderDetails.tsx, because both files use it)
type Question = {
  id: number;
  name: string;
  email: string;
  question: string;
  answered: boolean;
  created_at: string;
};
 
// ---------- Small helpers ----------
const packageNames: Record<string, string> = {
  "own-link": "Make your own link",
  "ready-template": "Ready template",
  custom: "Custom website",
};
 
const statusStyle: Record<string, { label: string; className: string }> = {
  new: { label: "New", className: "bg-rose-100 text-rose-700" },
  in_progress: { label: "In progress", className: "bg-amber-100 text-amber-800" },
  done: { label: "Done", className: "bg-green-100 text-green-800" },
};
 
// "2027-06-14" → "14 Jun 2027"
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
 
// how long ago: "5 hours ago", "2 days ago"
function timeAgo(iso: string) {
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
 
export default function AdminContent() {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [customers, setCustomers] = useState(0);
  const [orderTab, setOrderTab] = useState("all");          // which order tab is selected
  const [showAnswered, setShowAnswered] = useState(false);  // which question tab
  const [openOrder, setOpenOrder] = useState<Order | null>(null); // the order whose panel is open
 
  // 1. Who am I? Admin → load everything. Not admin → profile. Not logged in → login.
  useEffect(() => {
    api("/auth/me")
      .then((user: User) => {
        if (user.role !== "admin") {
          router.push("/profile");
          return;
        }
        setMe(user);
        return Promise.all([api("/admin/orders"), api("/admin/questions"), api("/admin/users")]).then(
          ([o, q, u]) => {
            setOrders(o);
            setQuestions(q);
            setCustomers(u.filter((x: User) => x.role === "user").length);
          }
        );
      })
      .catch(() => router.push("/login"));
  }, [router]);
 
  // 2. Actions
  async function logout() {
    await api("/auth/logout", { method: "POST" });
    router.push("/login");
  }
 
  async function changeStatus(id: number, status: string) {
    const updated: Order = await api(`/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    // replace the old order in the list with the updated one
    setOrders(orders.map((o) => (o.id === id ? updated : o)));
  }
 
  async function setAnswered(id: number, answered: boolean) {
    const updated: Question = await api(`/admin/questions/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ answered }),
    });
    setQuestions(questions.map((q) => (q.id === id ? updated : q)));
  }
 
  if (!me) return <p className="bg-[#fff8f2] p-8 pt-32">Loading…</p>;
 
  // 3. Numbers we calculate from the lists
  const count = (status: string) => orders.filter((o) => o.status === status).length;
  const openQuestions = questions.filter((q) => !q.answered);
  const visibleOrders = orderTab === "all" ? orders : orders.filter((o) => o.status === orderTab);
  const visibleQuestions = questions.filter((q) => q.answered === showAnswered);
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
 
  const tabs = [
    { key: "all", label: "All", n: orders.length },
    { key: "new", label: "New", n: count("new") },
    { key: "in_progress", label: "In progress", n: count("in_progress") },
    { key: "done", label: "Done", n: count("done") },
  ];
 
  const tabClass = (on: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm ${on ? "border-black bg-black text-white" : "border-stone-300 bg-white"}`;
 
  return (
    <section className="bg-[#fff8f2] px-6 pt-32 pb-20 md:px-14">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* ============ LEFT: DARK SIDEBAR ============ */}
        <aside className="h-fit rounded-2xl bg-[#1c1917] p-4 text-[#fff8f2] lg:sticky lg:top-28">
          <div className="flex items-center gap-3 border-b border-stone-700 px-2 pb-5 pt-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fff8f2] text-xl font-bold text-black">
              {me.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold">{me.name}</p>
              <p className="text-xs text-stone-400">Admin</p>
            </div>
          </div>
 
          <nav className="mt-4 flex flex-col gap-1 text-[15px]">
            <a href="#overview" className="rounded-xl bg-[#fff8f2] px-3 py-2.5 font-bold text-black">Overview</a>
            <a href="#orders" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-stone-300 hover:bg-stone-800">
              Orders
              {count("new") > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{count("new")} new</span>
              )}
            </a>
            <a href="#questions" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-stone-300 hover:bg-stone-800">
              Questions
              {openQuestions.length > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{openQuestions.length}</span>
              )}
            </a>
            <span className="flex justify-between px-3 py-2.5 text-stone-300">
              Customers <span>{customers}</span>
            </span>
          </nav>
 
          <button onClick={logout} className="mt-5 w-full rounded-xl border border-stone-600 py-2.5 text-sm hover:bg-stone-800">
            Log out
          </button>
        </aside>
 
        {/* ============ RIGHT: CONTENT ============ */}
        <div id="overview">
          <p className="text-lg text-stone-600">{today}</p>
          <h1 className="mt-1 text-5xl font-bold uppercase leading-none xl:text-6xl">Admin dashboard</h1>
 
          {/* --- 4 number boxes --- */}
          <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <div className="rounded-2xl bg-black px-6 py-5 text-white">
              <p className="text-4xl font-bold">{count("new")}</p>
              <p className="mt-1 text-sm text-stone-400">New orders</p>
            </div>
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-4xl font-bold">{count("in_progress")}</p>
              <p className="mt-1 text-sm text-stone-500">In progress</p>
            </div>
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-4xl font-bold">{openQuestions.length}</p>
              <p className="mt-1 text-sm text-stone-500">Open questions</p>
            </div>
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-4xl font-bold">{customers}</p>
              <p className="mt-1 text-sm text-stone-500">Customers</p>
            </div>
          </div>
 
          {/* --- ORDERS --- */}
          <div id="orders" className="mt-12 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold uppercase">Orders</h2>
            <div className="flex gap-2">
              {tabs.map((t) => (
                <button key={t.key} onClick={() => setOrderTab(t.key)} className={tabClass(orderTab === t.key)}>
                  {t.label} <span className="opacity-60">{t.n}</span>
                </button>
              ))}
            </div>
          </div>
 
          <div className="mt-4 overflow-x-auto rounded-2xl bg-white px-6 py-2">
            {visibleOrders.length === 0 ? (
              <p className="py-6 text-stone-500">No orders here yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-xs uppercase tracking-wider text-stone-400">
                    <th className="px-2 py-4">#</th>
                    <th className="px-2 py-4">Customer</th>
                    <th className="px-2 py-4">Package</th>
                    <th className="px-2 py-4">Template</th>
                    <th className="px-2 py-4">Event date</th>
                    <th className="px-2 py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleOrders.map((o) => (
                    // Click anywhere on the row → open the details panel
                    <tr
                      key={o.id}
                      onClick={() => setOpenOrder(o)}
                      className="cursor-pointer border-b border-stone-50 last:border-none hover:bg-stone-50"
                    >
                      <td className="px-2 py-4 text-stone-500">{o.id}</td>
                      <td className="px-2 py-4">
                        <p className="font-bold">{o.user.name}</p>
                        <p className="text-stone-500">{o.user.email}</p>
                      </td>
                      <td className="px-2 py-4">
                        <p className="font-bold">{packageNames[o.package] ?? o.package}</p>
                        {o.couple_names && <p className="text-stone-500">{o.couple_names}</p>}
                        {o.change_request && (
                          <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                            ✎ Change request
                          </span>
                        )}
                        {!o.couple_names && o.message && <p className="max-w-56 truncate text-stone-500" title={o.message}>{o.message}</p>}
                      </td>
                      <td className="px-2 py-4">
                        {o.template ? (
                          <div className="flex items-center gap-2">
                            <div
                              className={`${script.className} flex h-10 w-8 items-center justify-center rounded text-base`}
                              style={{ background: o.template.bg, color: o.template.color }}
                            >
                              {o.template.name.charAt(0)}
                            </div>
                            {o.template.name}
                          </div>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                      <td className="px-2 py-4">{o.event_date ? formatDate(o.event_date) : "—"}</td>
                      <td className="px-2 py-4">
                        {/* The coloured pill IS the dropdown: pick a new status → saved right away */}
                        <select
                          value={o.status}
                          onChange={(e) => changeStatus(o.id, e.target.value)}
                          onClick={(e) => e.stopPropagation()} // don't open the panel when using the dropdown
                          className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle[o.status]?.className ?? ""}`}
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In progress</option>
                          <option value="done">Done</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
 
          {/* --- QUESTIONS --- */}
          <div id="questions" className="mt-12 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold uppercase">Questions</h2>
            <div className="flex gap-2">
              <button onClick={() => setShowAnswered(false)} className={tabClass(!showAnswered)}>
                Unanswered <span className="opacity-60">{openQuestions.length}</span>
              </button>
              <button onClick={() => setShowAnswered(true)} className={tabClass(showAnswered)}>
                Answered <span className="opacity-60">{questions.length - openQuestions.length}</span>
              </button>
            </div>
          </div>
 
          {visibleQuestions.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white p-6 text-stone-500">
              {showAnswered ? "No answered questions yet." : "All questions answered. 🎉"}
            </p>
          ) : (
            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              {visibleQuestions.map((q) => (
                <div
                  key={q.id}
                  className={`flex flex-col rounded-2xl bg-white p-6 ${q.answered ? "" : "border-l-4 border-rose-600"}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold">{q.name}</p>
                      <p className="text-sm text-stone-500">{q.email} · {timeAgo(q.created_at)}</p>
                    </div>
                    {!q.answered && (
                      <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">New</span>
                    )}
                  </div>
                  <p className="mt-3 flex-1 text-stone-800">“{q.question}”</p>
                  <div className="mt-4 flex gap-2">
                    {/* mailto: opens your email app with the address and subject filled in */}
                    <a
                      href={`mailto:${q.email}?subject=${encodeURIComponent("Your question to SaveTheSeat")}`}
                      className="rounded-xl bg-black px-4 py-2 text-sm font-bold text-white"
                    >
                      Reply by email
                    </a>
                    <button
                      onClick={() => setAnswered(q.id, !q.answered)}
                      className="rounded-xl border-2 border-black px-4 py-1.5 text-sm font-bold"
                    >
                      {q.answered ? "Mark unanswered" : "Mark answered"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* The details panel (only when an order is clicked) */}
      {openOrder && (
        <OrderDetails
          key={openOrder.id}
          order={openOrder}
          onClose={() => setOpenOrder(null)}
          onSaved={(updated) => setOrders(orders.map((o) => (o.id === updated.id ? updated : o)))}
        />
      )}
    </section>
  );
}
 