"use client";

// apps/web/components/admin/OrderDetails.tsx  (replace the whole file)
// The panel that slides in when the admin clicks an order.
// "Edit details" button → every detail becomes an input you can change and save.
// Yellow box with the couple's change request + "Mark as handled".
// NEW: "Photos" card with the photos the couple uploaded in the order form.
// Works for every template: name and colours come from the order's template.

import { useEffect, useState } from "react";
import { api, API_URL } from "@/lib/api";

export type Order = {
  id: number;
  package: string;
  status: string;
  event_date: string | null;
  message: string | null;
  couple_names: string | null;
  ceremony_place: string | null;
  ceremony_time: string | null;
  party_place: string | null;
  party_time: string | null;
  rsvp_by: string | null;
  story: string | null;
  celebration_text: string | null;
  dress_code: string | null;
  parking: string | null;
  accommodation: string | null;
  change_request: string | null;
  website_url: string | null;
  created_at: string;
  user: { id: number; email: string; name: string; role: string };
  template: { id: number; name: string; slug: string; bg: string; color: string; price_cents: number } | null;
};

// All the fields the admin can edit. type decides which input is shown.
const fields = [
  { key: "couple_names", label: "Names", type: "text" },
  { key: "event_date", label: "Wedding date", type: "date" },
  { key: "ceremony_place", label: "Ceremony place, address", type: "text" },
  { key: "ceremony_time", label: "Ceremony time", type: "time" },
  { key: "party_place", label: "Celebration place, address", type: "text" },
  { key: "party_time", label: "Celebration time", type: "time" },
  { key: "rsvp_by", label: "RSVP deadline", type: "date" },
  { key: "story", label: "Our story", type: "long" },
  { key: "celebration_text", label: "About the celebration", type: "text" },
  { key: "dress_code", label: "Dress code", type: "text" },
  { key: "parking", label: "Parking", type: "text" },
  { key: "accommodation", label: "Accommodation", type: "text" },
  { key: "message", label: "Their wishes (only for you)", type: "long" },
] as const;

type FieldKey = (typeof fields)[number]["key"];

function niceDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

// NEW: one uploaded photo (same fields as OrderPhotoOut in the API)
type Photo = { id: number; spot: string; file_path: string; note: string | null };

// NEW: "hero" → "Hero" for the little label on each photo
const SPOT_NAMES: Record<string, string> = {
  hero: "Hero", story: "Our Story", ceremony: "Ceremony",
  celebration: "Celebration", rsvp: "RSVP", extra: "Extra",
};

export default function OrderDetails({
  order,
  onClose,
  onSaved,
}: {
  order: Order;
  onClose: () => void;
  onSaved: (updated: Order) => void;
}) {
  const [current, setCurrent] = useState(order);           // the order as it is saved now
  const [editing, setEditing] = useState(false);           // show inputs or text?
  // the values in the inputs. ?? "" because inputs can't hold null
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, order[f.key] ?? ""])) as Record<FieldKey, string>
  );
  const [status, setStatus] = useState(order.status);
  const [link, setLink] = useState(order.website_url ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);       // NEW

  // NEW: when the panel opens (or another order is clicked) → ask the API for this order's photos
  useEffect(() => {
    api(`/orders/${order.id}/photos`)
      .then(setPhotos)
      .catch(() => setPhotos([]));   // no photos / error → just show none
  }, [order.id]);

  // One function saves anything we send. The API only changes the fields we send.
  async function send(body: object) {
    setSaving(true);
    try {
      const updated: Order = await api(`/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setCurrent(updated);
      setStatus(updated.status); // keep the dropdown in sync
      onSaved(updated);
      setSaved(true);
      return true;
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not save");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveDetails() {
    // empty input → null (so dates don't get "")
    const body = Object.fromEntries(fields.map((f) => [f.key, draft[f.key].trim() || null]));
    if (await send(body)) setEditing(false);
  }

  const t = current.template;
  const input = "mt-1 w-full rounded-lg border-2 border-stone-300 bg-white px-3 py-2 focus:border-black focus:outline-none";

  return (
    // Dark see-through background. Clicking it closes the panel.
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      {/* stopPropagation: clicks INSIDE the panel don't close it */}
      <div className="h-full w-full max-w-xl overflow-y-auto bg-[#fff8f2] p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-stone-500">Order #{current.id} · {niceDate(current.created_at)}</p>
            <h2 className="text-4xl font-bold uppercase leading-none">{current.couple_names || "No names"}</h2>
          </div>
          <button onClick={onClose} className="text-3xl leading-none text-stone-500 hover:text-black">×</button>
        </div>

        {/* Template + customer */}
        <div className="mt-6 flex gap-4 rounded-2xl bg-white p-5">
          <div
            className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg text-center text-sm font-bold"
            style={{ background: t?.bg ?? "#111", color: t?.color ?? "#fff" }}
          >
            {t ? t.name : "Custom"}
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-stone-400">Template</p>
            <p className="text-lg font-bold uppercase">{t ? t.name : "Custom website"}</p>
            <p className="mt-2 text-xs uppercase tracking-wider text-stone-400">Customer</p>
            <p className="font-bold">{current.user.name}</p>
            <a href={`mailto:${current.user.email}`} className="text-stone-600 underline">{current.user.email}</a>
          </div>
        </div>

        {/* ---------- CHANGE REQUEST from the couple (only if there is one) ---------- */}
        {current.change_request && (
          <div className="mt-6 rounded-2xl border-l-4 border-amber-400 bg-amber-50 p-5">
            <p className="text-sm font-bold uppercase text-amber-800">Change request from the couple</p>
            <p className="mt-2 whitespace-pre-line">{current.change_request}</p>
            <p className="mt-2 text-sm text-stone-500">
              Text change? Use ✎ Edit details below. Design change? Do it in VS Code. Then:
            </p>
            <button
              onClick={() => send({ change_request: null, status: "done" })}
              disabled={saving}
              className="mt-3 rounded-xl bg-black px-4 py-2 text-sm font-bold text-white disabled:bg-stone-400"
            >
              ✓ Mark as handled (sets status to Done)
            </button>
          </div>
        )}

        {/* ---------- DETAILS: text, or inputs when editing ---------- */}
        <div className="mt-6 rounded-2xl bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold uppercase">Details</h3>
            {!editing && (
              <button onClick={() => setEditing(true)} className="rounded-lg border-2 border-black px-3 py-1 text-sm font-bold hover:bg-black hover:text-white">
                ✎ Edit details
              </button>
            )}
          </div>

          {fields.map((f) => (
            <div key={f.key} className="border-b border-stone-100 py-3 last:border-none">
              <p className="text-xs uppercase tracking-wider text-stone-400">{f.label}</p>
              {!editing ? (
                <p className="mt-0.5 whitespace-pre-line">
                  {current[f.key] ? (f.type === "date" ? niceDate(current[f.key]!) : current[f.key]) : "—"}
                </p>
              ) : f.type === "long" ? (
                <textarea rows={4} value={draft[f.key]}
                  onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                  className={`${input} resize-none`} />
              ) : (
                <input type={f.type} value={draft[f.key]}
                  onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                  className={input} />
              )}
            </div>
          ))}

          {editing && (
            <div className="mt-4 flex gap-3">
              <button onClick={saveDetails} disabled={saving}
                className="flex-1 rounded-xl bg-black py-3 font-bold text-white hover:bg-stone-800 disabled:bg-stone-400">
                {saving ? "Saving…" : "Save details"}
              </button>
              <button onClick={() => setEditing(false)} className="rounded-xl border-2 border-black px-5 font-bold">
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* ---------- NEW: PHOTOS the couple uploaded ---------- */}
        <div className="mt-6 rounded-2xl bg-white p-5">
          <h3 className="text-xl font-bold uppercase">Photos</h3>

          {photos.length === 0 ? (
            <p className="mt-2 text-stone-500">No photos. The stock photos are used.</p>
          ) : (
            photos.map((p) => (
              <div key={p.id} className="flex items-center gap-4 border-b border-stone-100 py-3 last:border-none">
                <img src={`${API_URL}/${p.file_path}`} alt={p.spot}
                  className="h-16 w-20 shrink-0 rounded-lg object-cover" />
                <div className="flex-1">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${
                    p.spot === "extra" ? "bg-black text-white" : "bg-stone-100"}`}>
                    {SPOT_NAMES[p.spot] ?? p.spot}
                  </span>
                  {p.note && <p className="mt-1.5 text-sm italic text-stone-600">&ldquo;{p.note}&rdquo;</p>}
                </div>
                {/* opens the full photo in a new tab → right-click "Save image as…" */}
                <a href={`${API_URL}/${p.file_path}`} target="_blank" rel="noreferrer"
                  className="rounded-lg border border-black px-3 py-1.5 text-sm font-bold hover:bg-black hover:text-white">
                  Open
                </a>
              </div>
            ))
          )}
        </div>

        {/* ---------- YOUR WORK: status + link ---------- */}
        <div className="mt-6 rounded-2xl bg-white p-5">
          <h3 className="text-xl font-bold uppercase">Your work</h3>

          <label className="mt-4 block">
            <span className="text-sm font-bold uppercase">Status</span>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setSaved(false); }}
              className="mt-2 w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-3">
              <option value="new">New</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </label>

          <label className="mt-4 block">
            <span className="text-sm font-bold uppercase">Website link</span>
            <input value={link} onChange={(e) => { setLink(e.target.value); setSaved(false); }}
              placeholder="/i/lena-jonas" className="mt-2 w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-3" />
            <span className="mt-1 block text-xs text-stone-500">
              Only the part after the address, e.g. /i/lena-jonas. The couple sees it once the status is Done.
            </span>
          </label>

          <button onClick={() => send({ status, website_url: link.trim() || null })} disabled={saving}
            className="mt-5 w-full rounded-xl bg-black py-3 font-bold text-white hover:bg-stone-800 disabled:bg-stone-400">
            {saving ? "Saving…" : saved ? "✓ Saved" : "Save"}
          </button>

          {current.website_url && (
            <a href={current.website_url} target="_blank" className="mt-3 block text-center text-sm underline">
              Open the website ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
