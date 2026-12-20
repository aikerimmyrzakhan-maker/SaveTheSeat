"use client";

import { useState } from "react";
import { api } from "@/lib/api";

// NEW FILE: apps/web/components/invite/useRsvp.ts
// The RSVP logic from MidnightSatin, moved into a "hook" so EVERY design can reuse it.
// A hook is just a function whose name starts with "use" and that uses other hooks (useState...).
//
//   const rsvp = useRsvp(slug);          // in any design
//   rsvp.form, rsvp.setForm, rsvp.attending, rsvp.sent, rsvp.submitting, rsvp.handleRsvp ...
//
// (Later, MidnightSatin can use it too and lose ~25 lines. Not needed today.)

export type Attending = "" | "yes" | "no"; // "" = "Please select" (nothing chosen yet)

export function useRsvp(slug?: string, startWith: Attending = "yes") {
  const [attending, setAttending] = useState<Attending>(startWith);
  const [form, setForm] = useState({ name: "", email: "", adults: 1, children: 0, message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false); // NEW: true while we wait for the API

  async function handleRsvp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      // Preview page (no slug) → only pretend. Real website → save to the API.
      if (slug) {
        await api(`/invitations/${slug}/rsvp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, attending: attending === "yes", message: form.message || null }),
        });
      }
      setSent(true);
    } catch {
      setError("Sorry, something went wrong. Please try again.");
    } finally {
      setSubmitting(false); // "finally" runs after success AND after an error
    }
  }

  return { attending, setAttending, form, setForm, sent, error, submitting, handleRsvp };
}
