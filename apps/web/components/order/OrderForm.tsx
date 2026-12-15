"use client"; // form with useState → runs in the browser
 
// apps/web/components/order/OrderForm.tsx  (replace the whole file)
// NEW: a "Make it personal" part: story, celebration text, dress code, parking, accommodation.
// The details form. On "Send order" → POST /orders → back to the profile.
 
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
 
type Template = { id: number; name: string; category: string; price_cents: number; bg: string; color: string };
 
export default function OrderForm({ templateId }: { templateId: number }) {
  const router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
 
  // One state object for all fields (instead of 8 separate useStates)
  const [form, setForm] = useState({
    couple_names: "",
    event_date: "",
    ceremony_place: "",
    ceremony_time: "",
    party_place: "",
    party_time: "",
    rsvp_by: "",
    message: "",
    story: "",
    celebration_text: "",
    dress_code: "",
    parking: "",
    accommodation: "",
  });
 
  // Changes ONE field and keeps the others: update("party_time", "17:00")
  function update(field: keyof typeof form, value: string) {
    setForm({ ...form, [field]: value });
  }
 
  // 1. Must be logged in. Then find the chosen template in the list.
  useEffect(() => {
    api("/auth/me")
      .then(() => api("/templates"))
      .then((list: Template[]) => {
        const found = list.find((t) => t.id === templateId);
        if (found) setTemplate(found);
        else setError("Template not found. Please pick one from your cart.");
      })
      .catch(() => router.push("/login"));
  }, [templateId, router]);
 
  // 2. Send the order
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await api("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          package: "ready-template",
          template_id: templateId,
          couple_names: form.couple_names,
          // empty fields → null (the API expects a date or nothing, not "")
          event_date: form.event_date || null,
          ceremony_place: form.ceremony_place || null,
          ceremony_time: form.ceremony_time || null,
          party_place: form.party_place || null,
          party_time: form.party_time || null,
          rsvp_by: form.rsvp_by || null,
          message: form.message || null,
          story: form.story || null,
          celebration_text: form.celebration_text || null,
          dress_code: form.dress_code || null,
          parking: form.parking || null,
          accommodation: form.accommodation || null,
        }),
      });
      router.push("/profile"); // later: go to payment first
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSending(false);
    }
  }
 
  const field = "mt-2 w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-3 focus:border-black focus:outline-none";
  const label = "text-sm font-bold uppercase tracking-wide";
 
  return (
    <section className="mx-auto max-w-5xl px-6 pt-32 pb-20">
      <p className="text-lg text-stone-600">Almost there</p>
      <h1 className="text-5xl font-bold uppercase leading-none xl:text-6xl">Your wedding details</h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        We use these to fill in your invitation website. You can change small things later.
      </p>
 
      {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
 
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_300px]">
        {/* ---------- THE FORM ---------- */}
        <form onSubmit={handleSubmit} className="grid gap-5 rounded-2xl bg-white p-8 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={label}>Your names *</span>
            <input required placeholder="Lena & Jonas" value={form.couple_names}
              onChange={(e) => update("couple_names", e.target.value)} className={field} />
          </label>
 
          <label>
            <span className={label}>Wedding date</span>
            <input type="date" value={form.event_date}
              onChange={(e) => update("event_date", e.target.value)} className={field} />
          </label>
          <label>
            <span className={label}>RSVP deadline</span>
            <input type="date" value={form.rsvp_by}
              onChange={(e) => update("rsvp_by", e.target.value)} className={field} />
          </label>
 
          <h2 className="mt-4 text-2xl font-bold uppercase sm:col-span-2">Ceremony</h2>
          <label>
            <span className={label}>Place & address</span>
            <input placeholder="St. Mary's Church, 123 Wedding Lane" value={form.ceremony_place}
              onChange={(e) => update("ceremony_place", e.target.value)} className={field} />
          </label>
          <label>
            <span className={label}>Time</span>
            <input type="time" value={form.ceremony_time}
              onChange={(e) => update("ceremony_time", e.target.value)} className={field} />
          </label>
 
          <h2 className="mt-4 text-2xl font-bold uppercase sm:col-span-2">Celebration</h2>
          <label>
            <span className={label}>Place & address</span>
            <input placeholder="The Rose Garden, 456 Celebration Ave" value={form.party_place}
              onChange={(e) => update("party_place", e.target.value)} className={field} />
          </label>
          <label>
            <span className={label}>Time</span>
            <input type="time" value={form.party_time}
              onChange={(e) => update("party_time", e.target.value)} className={field} />
          </label>
 
          {/* ---------- NEW: personal texts for the website ---------- */}
          <h2 className="mt-4 text-2xl font-bold uppercase sm:col-span-2">Make it personal</h2>
          <p className="-mt-3 text-sm text-stone-500 sm:col-span-2">
            All optional. Leave a field empty and we&apos;ll use a nice standard text.
          </p>
          <label className="sm:col-span-2">
            <span className={label}>Our story</span>
            <textarea rows={4} placeholder="How you met, the proposal, …" value={form.story}
              onChange={(e) => update("story", e.target.value)} className={`${field} resize-none`} />
          </label>
          <label className="sm:col-span-2">
            <span className={label}>About the celebration</span>
            <input placeholder="Dinner, drinks, dancing and unforgettable memories." value={form.celebration_text}
              onChange={(e) => update("celebration_text", e.target.value)} className={field} />
          </label>
          <label>
            <span className={label}>Dress code</span>
            <input placeholder="Elegant" value={form.dress_code}
              onChange={(e) => update("dress_code", e.target.value)} className={field} />
          </label>
          <label>
            <span className={label}>Parking</span>
            <input placeholder="Free parking at the venue" value={form.parking}
              onChange={(e) => update("parking", e.target.value)} className={field} />
          </label>
          <label className="sm:col-span-2">
            <span className={label}>Accommodation</span>
            <input placeholder="Hotel Rosewood, 5 minutes away" value={form.accommodation}
              onChange={(e) => update("accommodation", e.target.value)} className={field} />
          </label>
 
          <label className="mt-4 sm:col-span-2">
            <span className={label}>Anything else?</span>
            <textarea rows={4} placeholder="Your story, dress code, colours you like, links to your photos…"
              value={form.message} onChange={(e) => update("message", e.target.value)}
              className={`${field} resize-none`} />
          </label>
 
          <button disabled={sending || !template}
            className="mt-2 rounded-xl bg-black py-4 text-lg font-bold text-white hover:bg-stone-800 disabled:bg-stone-400 sm:col-span-2">
            {sending ? "Sending…" : "Send order"}
          </button>
          <p className="text-center text-sm text-stone-500 sm:col-span-2">
            Online payment coming soon. For now we&apos;ll contact you.
          </p>
        </form>
 
        {/* ---------- WHAT YOU ORDER (right side) ---------- */}
        {template && (
          <aside className="h-fit rounded-2xl bg-white p-6">
            <p className="text-sm font-bold uppercase text-stone-500">Your template</p>
            <div className="mt-3 flex aspect-[4/5] items-center justify-center rounded-xl text-3xl font-bold"
              style={{ background: template.bg, color: template.color }}>
              {template.name}
            </div>
            <p className="mt-4 text-sm text-stone-500">{template.category}</p>
            <p className="text-lg font-bold uppercase">{template.name}</p>
            <p className="mt-2 text-3xl font-bold">€{Math.round(template.price_cents / 100)}</p>
          </aside>
        )}
      </div>
    </section>
  );
}
 