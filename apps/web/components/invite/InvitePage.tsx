"use client";

// NEW FILE: apps/web/components/invite/InvitePage.tsx
// Loads the couple's details from the API, picks the right design, and shows it.

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { designs } from "./designs";
import type { InvitationData } from "./types";

type Invitation = InvitationData & { template_slug: string | null };

export default function InvitePage({ slug }: { slug: string }) {
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api(`/invitations/${slug}`)
      .then(setInvitation)
      .catch(() => setError(true));
  }, [slug]);

  if (error) return <p className="p-10 text-center text-xl">This invitation doesn&apos;t exist.</p>;
  if (!invitation) return <p className="p-10 text-center">Loading…</p>;

  const Design = invitation.template_slug ? designs[invitation.template_slug] : undefined;
  if (!Design) return <p className="p-10 text-center">This design isn&apos;t available yet.</p>;

  return <Design data={invitation} slug={slug} />;
}
