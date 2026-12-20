"use client"; // the RSVP form uses useState, and smooth scrolling uses useEffect

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pinyon_Script, Cormorant_Garamond } from "next/font/google";
import Reveal from "@/components/invite/Reveal";
import { api } from "@/lib/api";
import { type DesignProps, type InvitationData, initials, dotDate, longDate, shortDate, time12, splitPlace, photo } from "./types";

// Copy into apps/web/components/invite/MidnightSatin.tsx (replace the whole file)
// Shows the REAL couple's details (from the database) + the RSVP form saves to the API.
// Also uses their story, celebration text, dress code, parking and accommodation.
// NEW: shows the couple's own photos (from the order form). No photo for a spot → the stock photo.
// The "Midnight Satin" invitation template (your Canva design "Wedding invitation website").

// ---------- Fonts ----------
const script = Pinyon_Script({ weight: "400", subsets: ["latin"] }); // the big handwritten titles
const serif = Cormorant_Garamond({ weight: ["400", "500", "600"], subsets: ["latin"] }); // everything else

// ---------- DEMO couple: shown on the template preview (/templates/midnight-satin) ----------
const demo = {
  initials: "L & J",
  names: "Lena & Jonas",
  date: "12 · 06 · 2027",
  story: {
    tagline: "Two hearts, one love, a lifetime together.",
    text: "We found each other, fell in love and now we can’t wait to say YES to forever.",
  },
  ceremony: {
    day: "Saturday, June 12, 2027",
    time: "2:00 PM",
    place: "St. Mary’s Church",
    address: "123 Wedding Lane, Rosewood",
  },
  celebration: {
    place: "The Rose Garden",
    address: "456 Celebration Ave, Rosewood",
    time: "5:00 PM",
    text: "Dinner, drinks, dancing and unforgettable memories.",
  },
  details: [
    { icon: "shirt", title: "Dresscode", text: "Elegant" },
    { icon: "car", title: "Parking", text: "Available" },
    { icon: "bed", title: "Accommodation", text: "Nearby" },
    { icon: "pin", title: "Directions", text: "On our website" },
  ],
  rsvpBy: "May 15, 2027",
};

// ---------- Real couple: turn the database fields into the same shape as "demo" ----------
// Anything the couple didn't fill in → we keep the demo text.
function fromData(d: InvitationData): typeof demo {
  const names = d.couple_names || demo.names;
  const ceremony = d.ceremony_place ? splitPlace(d.ceremony_place) : null;
  const party = d.party_place ? splitPlace(d.party_place) : null;
  return {
    ...demo,                                   // start with the demo, then replace what they filled in
    initials: initials(names),
    names,
    date: d.event_date ? dotDate(d.event_date) : "",
    ceremony: {
      day: d.event_date ? longDate(d.event_date) : "",
      time: d.ceremony_time ? time12(d.ceremony_time) : "",
      place: ceremony?.name ?? "",
      address: ceremony?.address ?? "",
    },
    story: {
      ...demo.story,
      text: d.story || demo.story.text,        // || = "if empty, use the demo text"
    },
    celebration: {
      ...demo.celebration,
      text: d.celebration_text || demo.celebration.text,
      place: party?.name ?? "",
      address: party?.address ?? "",
      time: d.party_time ? time12(d.party_time) : "",
    },
    rsvpBy: d.rsvp_by ? shortDate(d.rsvp_by) : "",
    details: [
      { icon: "shirt", title: "Dresscode", text: d.dress_code || demo.details[0].text },
      { icon: "car", title: "Parking", text: d.parking || demo.details[1].text },
      { icon: "bed", title: "Accommodation", text: d.accommodation || demo.details[2].text },
      demo.details[3], // Directions: stays "On our website" (the map button is above)
    ],
  };
}

// ---------- Colours (same as the Canva design) ----------
// dark #12100e · cream background #ece5da · polaroid frame #f4f0e6 · light text #efe6d6 · gold #d6b27a

// Small helpers so the JSX below stays readable
const label = "text-xs uppercase tracking-[0.3em]"; // "TOGETHER FOREVER" style
const nav = [
  { href: "#story", text: "Our story" },
  { href: "#ceremony", text: "Ceremony" },
  { href: "#celebration", text: "Celebration" },
  { href: "#details", text: "Details" },
  { href: "#rsvp", text: "RSVP" },
];

// A polaroid: cream frame, photo, thick bottom edge, soft shadow
function Polaroid({ src, alt, width }: { src: string; alt: string; width: number }) {
  return (
    <div className="bg-[#f4f0e6] p-3 pb-10 shadow-2xl" style={{ width }}>
      <div className="relative aspect-[6/5] w-full">
        {/* unoptimized: the couple's photos come from the API (localhost:8000), Next shows them as they are */}
        <Image src={src} alt={alt} fill className="object-cover" sizes={`${width}px`} unoptimized={src.startsWith("http")} />
      </div>
    </div>
  );
}

// Thin line icons for the 4 detail cards
function Icon({ name }: { name: string }) {
  const common = { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.3 };
  if (name === "shirt")
    return <svg {...common} viewBox="0 0 24 24"><path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3Z" /></svg>;
  if (name === "car")
    return <svg {...common} viewBox="0 0 24 24"><path d="M3 16v-4l2-5h14l2 5v4H3Z" /><circle cx="7" cy="16" r="1.5" /><circle cx="17" cy="16" r="1.5" /></svg>;
  if (name === "bed")
    return <svg {...common} viewBox="0 0 24 24"><path d="M3 18V8M3 13h18v5M21 13v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="10.5" r="1.5" /></svg>;
  return <svg {...common} viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11Z" /><circle cx="12" cy="10" r="2" /></svg>;
}

export default function MidnightSatin({ data, slug }: DesignProps) {
  // Real couple if we got data, otherwise the demo couple
  const invitation = data ? fromData(data) : demo;

  // NEW: the couple's photo for each spot, or the stock photo if they didn't upload one
  const pics = {
    hero: photo(data, "hero", "/invite/couple.jpg"),
    story: photo(data, "story", "/invite/bride.jpg"),
    ceremony: photo(data, "ceremony", "/invite/chapel.jpg"),
    celebration: photo(data, "celebration", "/invite/table.jpg"),
    rsvp: photo(data, "rsvp", "/invite/rings.jpg"),
  };

  // Smooth scrolling for the nav links, only while this page is open
  useEffect(() => {
    const html = document.documentElement;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = "";
    };
  }, []);

  // ---------- RSVP form ----------
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", adults: 1, children: 0, message: "" });

  async function handleRsvp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    // Preview page (no slug) → only pretend. Real website → save to the API.
    if (slug) {
      try {
        await api(`/invitations/${slug}/rsvp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, attending: attending === "yes", message: form.message || null }),
        });
      } catch {
        setError("Sorry, something went wrong. Please try again.");
        return;
      }
    }
    setSent(true);
  }

  const field =
    "w-full border border-stone-600 bg-white/5 px-3 py-2.5 text-[#efe6d6] placeholder:text-stone-500 focus:border-[#efe6d6] focus:outline-none";

  // Satin background with a dark layer on top, reused in 3 sections
  const satinBg = {
    backgroundImage: "linear-gradient(rgba(18,16,14,0.55), rgba(18,16,14,0.55)), url(/invite/satin.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <div className={`${serif.className} bg-[#12100e] text-[#efe6d6]`}>
      {/* ============ HEADER (fixed, 72px high) ============ */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-[72px] items-center justify-between border-b border-white/10 bg-[#12100e]/90 px-6 backdrop-blur md:px-12">
        <a href="#home" className={`${script.className} text-3xl`}>{invitation.initials}</a>
        <nav className="hidden gap-8 md:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className={`${label} text-[11px] hover:text-[#d6b27a]`}>
              {n.text}
            </a>
          ))}
        </nav>
      </header>

      {/* ============ 1. WELCOME ============ */}
      {/* scroll-mt-[72px]: when you jump here, stop 72px lower so the header doesn't cover the title */}
      <section id="home" style={satinBg} className="flex min-h-screen scroll-mt-[72px] flex-col items-center justify-center px-6 pt-28 pb-20 text-center">
        <Reveal><p className={`${label} text-[#d6b27a]`}>Together forever</p></Reveal>
        <Reveal rotate={-5} className="mt-6"><Polaroid src={pics.hero} alt="The couple" width={260} /></Reveal>
        <Reveal delay={100}>
          <h1 className={`${script.className} mt-4 text-7xl leading-tight md:text-9xl`}>{invitation.names}</h1>
        </Reveal>
        <Reveal delay={200}><p className={`${label} mt-6`}>We’re getting married!</p></Reveal>
        <Reveal delay={300}><p className="mt-4 text-xl tracking-[0.3em] text-[#d6b27a]">{invitation.date}</p></Reveal>
      </section>

      {/* ============ 2. OUR STORY ============ */}
      <section id="story" className="scroll-mt-[72px] bg-[#ece5da] px-6 py-24 text-[#1c1917] md:px-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[9/10] w-full">
              <Image src={pics.story} alt="Our story" fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw"
                unoptimized={pics.story.startsWith("http")} />
            </div>
          </Reveal>
          <Reveal delay={150}>
            <h2 className={`${script.className} text-7xl md:text-8xl`}>Our Story</h2>
            <p className={`${label} mt-4 text-[11px] text-stone-600`}>{invitation.story.tagline}</p>
            <p className="mt-4 max-w-md text-2xl leading-relaxed">{invitation.story.text}</p>
          </Reveal>
        </div>
      </section>

      {/* ============ 3. CEREMONY ============ */}
      <section id="ceremony" style={satinBg} className="scroll-mt-[72px] px-6 py-24 md:px-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <Reveal rotate={5} className="justify-self-center">
            <Polaroid src={pics.ceremony} alt="The church" width={300} />
          </Reveal>
          <Reveal delay={150} className="text-center">
            <h2 className={`${script.className} text-7xl md:text-8xl`}>The Ceremony</h2>
            <div className={`${label} mt-6 space-y-2 text-[11px] text-[#d6b27a]`}>
              <p>{invitation.ceremony.day}</p>
              <p>{invitation.ceremony.time}</p>
              <p className="text-[#efe6d6]">{invitation.ceremony.place}</p>
            </div>
            <p className="mt-2 text-lg">{invitation.ceremony.address}</p>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${invitation.ceremony.place} ${invitation.ceremony.address}`)}`}
              target="_blank"
              className={`${label} mt-8 inline-block border border-[#efe6d6]/60 px-6 py-3 text-[11px] transition-colors duration-200 hover:bg-[#efe6d6] hover:text-[#12100e]`}
            >
              Get directions
            </a>
          </Reveal>
        </div>
      </section>

      {/* ============ 4. CELEBRATION ============ */}
      <section id="celebration" className="scroll-mt-[72px] bg-[#ece5da] px-6 py-24 text-[#1c1917] md:px-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <Reveal>
            <h2 className={`${script.className} text-7xl leading-[0.9] md:text-8xl`}>Let’s<br />Celebrate!</h2>
            <p className={`${label} mt-6 text-[11px] text-[#9a6b2f]`}>{invitation.celebration.place}</p>
            <p className="mt-1 text-lg">{invitation.celebration.address}</p>
            <p className={`${label} mt-5 text-[11px] text-stone-600`}>{invitation.celebration.time}</p>
            <p className="mt-3 max-w-md text-2xl leading-relaxed">{invitation.celebration.text}</p>
          </Reveal>
          <Reveal delay={150}>
            <div className="relative aspect-[8/7] w-full">
              <Image src={pics.celebration} alt="The celebration" fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw"
                unoptimized={pics.celebration.startsWith("http")} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ 5. IMPORTANT DETAILS ============ */}
      <section id="details" className="scroll-mt-[72px] bg-[#12100e] px-6 py-24 md:px-16">
        <Reveal><h2 className={`${script.className} text-center text-7xl md:text-8xl`}>Important Details</h2></Reveal>
        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-4 md:grid-cols-4">
          {invitation.details.map((d, i) => (
            // delay={i * 100}: the 4 cards appear one after another
            <Reveal key={d.title} delay={i * 100}>
              <div className="flex h-full flex-col items-center border border-white/15 px-4 py-10 text-center">
                <Icon name={d.icon} />
                <p className="mt-4 text-lg font-semibold text-[#d6b27a]">{d.title}</p>
                <p className="text-stone-400">{d.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ 6. RSVP ============ */}
      <section id="rsvp" style={satinBg} className="scroll-mt-[72px] px-6 py-24 text-center">
        <Reveal rotate={-6} className="mx-auto w-fit">
          <Polaroid src={pics.rsvp} alt="Rings" width={150} />
        </Reveal>
        <Reveal><h2 className={`${script.className} mt-4 text-7xl md:text-8xl`}>Kindly RSVP</h2></Reveal>
        <Reveal delay={100}>
          <p className="mt-3 text-xl">
            Please let us know {invitation.rsvpBy ? `by ${invitation.rsvpBy} ` : ""}if you can join us.
          </p>
        </Reveal>

        <Reveal delay={200}>
          {sent ? (
            <p className="mx-auto mt-10 max-w-xl border border-white/20 bg-black/30 p-8 text-2xl">
              Thank you! We’ve received your answer. 💛
            </p>
          ) : (
            <form onSubmit={handleRsvp} className="mx-auto mt-10 grid max-w-xl gap-5 text-left sm:grid-cols-2">
              <label className="block">
                <span className={`${label} text-[10px]`}>Full name</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${field} mt-2`} />
              </label>
              <label className="block">
                <span className={`${label} text-[10px]`}>Email</span>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`${field} mt-2`} />
              </label>

              <div className="sm:col-span-2">
                <span className={`${label} text-[10px]`}>Will you attend?</span>
                <div className="mt-2 flex gap-6">
                  <label className="flex items-center gap-2">
                    <input type="radio" className="accent-[#d6b27a]" name="attend" checked={attending === "yes"} onChange={() => setAttending("yes")} />
                    Joyfully accepts
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" className="accent-[#d6b27a]" name="attend" checked={attending === "no"} onChange={() => setAttending("no")} />
                    Regretfully declines
                  </label>
                </div>
              </div>

              {/* Only ask how many people are coming if they're coming */}
              {attending === "yes" && (
                <>
                  <label className="block">
                    <span className={`${label} text-[10px]`}>Number of adults</span>
                    <input type="number" min={1} max={20} value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} className={`${field} mt-2`} />
                  </label>
                  <label className="block">
                    <span className={`${label} text-[10px]`}>Number of children</span>
                    <input type="number" min={0} max={20} value={form.children} onChange={(e) => setForm({ ...form, children: Number(e.target.value) })} className={`${field} mt-2`} />
                  </label>
                </>
              )}

              <label className="block sm:col-span-2">
                <span className={`${label} text-[10px]`}>Dietary requirements or message</span>
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${field} mt-2 resize-none`} />
              </label>

              {error && <p className="text-center text-red-300 sm:col-span-2">{error}</p>}

              {/* Outlined → filled cream on hover, 0.2s */}
              <button
                className={`${label} justify-self-center border border-[#efe6d6]/70 px-8 py-3 text-[11px] transition-colors duration-200 hover:bg-[#efe6d6] hover:text-[#12100e] sm:col-span-2`}
              >
                Send RSVP ♥
              </button>
            </form>
          )}
        </Reveal>

        <Reveal><p className={`${label} mt-20 text-[11px] text-[#d6b27a]`}>We can’t wait to celebrate with you!</p></Reveal>
      </section>
    </div>
  );
}
