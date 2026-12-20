"use client"; // the RSVP form uses state, and smooth scrolling uses useEffect
 
import { useEffect } from "react";
import { Great_Vibes, Cormorant_Garamond, Montserrat } from "next/font/google";
import ScrollReveal from "./ScrollReveal";
import { useRsvp } from "./useRsvp";
import { CornerBotanical, Divider, Flourish, LeafSprig, OvalFrame } from "./Botanicals";
import { type DesignProps, type InvitationData, initials, dotDate, longDate, shortDate, time12, splitPlace, photo } from "./types";
 
// apps/web/components/invite/BotanicalOval.tsx  (replace the whole file)
// NEW: shows the couple's own photos from the order form (search "photo(").
// The "Botanical Oval" invitation: cream / blush / sage, oval photo frames with leaf sprigs,
// script headings. Same 6 sections + same props as Midnight Satin.
 
// ---------- Fonts ----------
const script = Great_Vibes({ weight: "400", subsets: ["latin"] });                         // big handwritten titles
const serif = Cormorant_Garamond({ weight: ["400", "500", "600"], subsets: ["latin"] });   // body text
const sans = Montserrat({ weight: ["500", "600"], subsets: ["latin"] });                    // small labels, nav, form
 
// ---------- Colours ----------
// brown #7a5c45 · ink #3b3733 · cream #f9f7f2 · paper #fdfcf9 · blush #f6eeeb · sage #edf0ea · leaf #9fb0a2
 
// ---------- DEMO couple (template preview /templates/botanical-oval) ----------
const demo = {
  initials: "L & J",
  names: "Lena & Jonas",
  date: "12 · 06 · 2027",
  // Empty "" → the "Add your photo here" placeholder, like your mockup.
  // Want real photos in the preview? Use the Midnight Satin ones, e.g. hero: "/invite/couple.jpg"
  photos: { hero: "", story: "", ceremony: "", celebration: "", rsvp: "" },
  story: {
    tagline: "Two hearts. One love. A lifetime together.",
    text: "We found each other, fell in love and now we can’t wait to say YES to forever.",
  },
  ceremony: { day: "Saturday, June 12, 2027", time: "2:00 PM", place: "St. Mary’s Church", address: "123 Wedding Lane, Rosewood" },
  celebration: {
    place: "The Rose Garden",
    address: "456 Celebration Ave, Rosewood",
    time: "5:00 PM",
    text: "Dinner, drinks, dancing and unforgettable memories.",
  },
  details: [
    { title: "Dresscode", text: "Elegant" },
    { title: "Parking", text: "Available" },
    { title: "Accommodation", text: "Nearby" },
    { title: "Directions on", text: "our Website" },
  ],
  rsvpBy: "May 15, 2027",
};
 
// ---------- Real couple → same shape as "demo" (same idea as in MidnightSatin) ----------
function fromData(d: InvitationData): typeof demo {
  const names = d.couple_names || demo.names;
  const ceremony = d.ceremony_place ? splitPlace(d.ceremony_place) : null;
  const party = d.party_place ? splitPlace(d.party_place) : null;
  return {
    ...demo,
    initials: initials(names),
    names,
    date: d.event_date ? dotDate(d.event_date) : "",
    // NEW: the couple's photos. No photo for a spot → "" → the "Add your photo here" placeholder
    photos: {
      hero: photo(d, "hero", ""),
      story: photo(d, "story", ""),
      ceremony: photo(d, "ceremony", ""),
      celebration: photo(d, "celebration", ""),
      rsvp: photo(d, "rsvp", ""),
    },
    story: { ...demo.story, text: d.story || demo.story.text },
    ceremony: {
      day: d.event_date ? longDate(d.event_date) : "",
      time: d.ceremony_time ? time12(d.ceremony_time) : "",
      place: ceremony?.name ?? "",
      address: ceremony?.address ?? "",
    },
    celebration: {
      text: d.celebration_text || demo.celebration.text,
      place: party?.name ?? "",
      address: party?.address ?? "",
      time: d.party_time ? time12(d.party_time) : "",
    },
    details: [
      { title: "Dresscode", text: d.dress_code || demo.details[0].text },
      { title: "Parking", text: d.parking || demo.details[1].text },
      { title: "Accommodation", text: d.accommodation || demo.details[2].text },
      demo.details[3],
    ],
    rsvpBy: d.rsvp_by ? shortDate(d.rsvp_by) : "",
  };
}
 
// ---------- Reusable class strings ----------
const label = `${sans.className} text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9c7f63]`; // "THE BEGINNING OF FOREVER"
const heading = `${script.className} text-6xl leading-[1.05] text-[#7a5c45] md:text-7xl`;               // "Our Story"
const strong = `${sans.className} text-xs font-semibold uppercase tracking-[0.15em] text-[#3b3733]`;   // "ST. MARY'S CHURCH"
const shortLine = "my-6 h-px w-8 bg-[#c9b49f]";
 
// scroll-mt = "scroll-margin-top": when a nav link jumps here, stop this far ABOVE the section,
// so the sticky header doesn't cover the heading. Header is taller on mobile (2 rows) → 110px.
const sectionBase = "relative overflow-hidden scroll-mt-[110px] md:scroll-mt-[85px] px-6 py-24 md:px-16";
 
// Hover/focus transitions (0.2s). In Tailwind v4, "-translate-y-0.5" (2px lift) uses the CSS
// "translate" property, so that's the name we list in transition-[...].
// motion-reduce:… = only applies when the device has "reduce motion" on → no transition, no lift.
const noMotion = "motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const outlineBtn = `${sans.className} inline-block border border-[#7a5c45]/70 px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#3b3733]
  transition-[background-color,color,translate] duration-200 hover:-translate-y-0.5 hover:bg-[#7a5c45] hover:text-[#fdfcf9] ${noMotion}`;
const submitBtn = `${sans.className} border border-[#7a5c45] bg-[#7a5c45] px-9 py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#fdfcf9]
  transition-[background-color,color,translate,opacity] duration-200 hover:-translate-y-0.5 hover:bg-transparent hover:text-[#7a5c45]
  disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-[#7a5c45] disabled:hover:text-[#fdfcf9] ${noMotion}`;
// Form fields: border colour + soft "glow" (ring = box-shadow) fade in on focus
const field = `${sans.className} mt-2 w-full border border-[#d9d1c7] bg-[#fffdf9] px-3 py-2.5 text-sm text-[#3b3733]
  transition-[border-color,box-shadow] duration-200 focus:border-[#7a5c45] focus:outline-none focus:ring-4 focus:ring-[#7a5c45]/10 motion-reduce:transition-none`;
const fieldLabel = `${sans.className} text-[11px] font-semibold text-[#3b3733]`;
 
const nav = [
  { href: "#story", text: "Our story" },
  { href: "#ceremony", text: "Ceremony" },
  { href: "#celebration", text: "Celebration" },
  { href: "#details", text: "Details" },
  { href: "#rsvp", text: "RSVP" },
];
 
export default function BotanicalOval({ data, slug }: DesignProps) {
  const invitation = data ? fromData(data) : demo;
  const rsvp = useRsvp(slug, ""); // "" → the dropdown starts on "Please select"
 
  // Smooth scrolling for the nav links — but NOT for "reduce motion" visitors (they jump).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = ""; // put it back when leaving this page
    };
  }, []);
 
  return (
    <div className={`${serif.className} bg-[#f9f7f2] text-[#3b3733]`}>
      {/* ============ HEADER (sticky) ============ */}
      <header className="sticky top-0 z-50 flex flex-col items-center gap-2 border-b border-[#e4ddd3] bg-[#f9f7f2]/95 px-6 py-3 backdrop-blur md:h-[68px] md:flex-row md:justify-between md:px-16 md:py-0">
        <a href="#home" className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#b9a28c] text-sm text-[#7a5c45]">
          {invitation.initials}
          <LeafSprig className="absolute -left-1 -top-2 w-3 -rotate-45 text-[#9fb0a2]" />
          <LeafSprig className="absolute -bottom-2 -right-1 w-3 rotate-[135deg] text-[#9fb0a2]" />
        </a>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1 md:gap-9">
          {nav.map((n) => (
            <a key={n.href} href={n.href}
              className={`${sans.className} text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4a4541] transition-colors duration-200 hover:text-[#9c7f63] motion-reduce:transition-none`}>
              {n.text}
            </a>
          ))}
        </nav>
      </header>
 
      {/* ============ 1. WELCOME ============ */}
      <section id="home" className={`${sectionBase} flex min-h-[calc(100vh-68px)] items-center justify-center text-center`}>
        <CornerBotanical side="left" />
        <ScrollReveal>
          <p className={label}>Together forever</p>
          <div className="mt-6"><OvalFrame src={invitation.photos.hero} alt="The couple" /></div>
          <h1 className={`${script.className} mt-6 text-7xl leading-tight text-[#7a5c45] md:text-9xl`}>{invitation.names}</h1>
          <div className="mt-4"><Divider /></div>
          <p className="mt-6 text-2xl uppercase tracking-[0.3em] md:text-3xl">We’re getting married!</p>
          <p className="mt-6 text-2xl tracking-[0.3em] text-[#9c7f63]">{invitation.date}</p>
        </ScrollReveal>
      </section>
 
      {/* ============ 2. OUR STORY (photo, then text) ============ */}
      <section id="story" className={`${sectionBase} bg-[#fdfcf9]`}>
        <CornerBotanical side="right" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2">
          <ScrollReveal><OvalFrame src={invitation.photos.story} alt="The couple" /></ScrollReveal>
          <ScrollReveal delay={150}>
            <p className={label}>The beginning of forever</p>
            <h2 className={`${heading} mt-2`}>Our Story</h2>
            <p className="mt-6 max-w-md text-2xl font-medium uppercase leading-snug tracking-[0.12em]">{invitation.story.tagline}</p>
            <p className="mt-4 max-w-md text-2xl leading-relaxed">{invitation.story.text}</p>
          </ScrollReveal>
        </div>
      </section>
 
      {/* ============ 3. CEREMONY (text, then photo) ============ */}
      <section id="ceremony" className={`${sectionBase} bg-[#f6eeeb]`}>
        <CornerBotanical side="left" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2">
          <ScrollReveal>
            <p className={label}>The moment we say I do</p>
            <h2 className={`${heading} mt-2`}>The Ceremony</h2>
            <div className={shortLine} />
            <p className={strong}>{invitation.ceremony.day}</p>
            <p className="mt-3 text-3xl text-[#7a5c45]">{invitation.ceremony.time}</p>
            <p className={`${strong} mt-2`}>{invitation.ceremony.place}</p>
            <p className="mt-2 text-xl">{invitation.ceremony.address}</p>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${invitation.ceremony.place} ${invitation.ceremony.address}`)}`}
              target="_blank"
              rel="noreferrer"
              className={`${outlineBtn} mt-8`}
            >
              Get directions
            </a>
          </ScrollReveal>
          <ScrollReveal delay={150}><OvalFrame src={invitation.photos.ceremony} alt="The church" /></ScrollReveal>
        </div>
      </section>
 
      {/* ============ 4. CELEBRATION (photo, then text) ============ */}
      <section id="celebration" className={`${sectionBase} bg-[#fdfcf9]`}>
        <CornerBotanical side="right" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2">
          <ScrollReveal><OvalFrame src={invitation.photos.celebration} alt="The celebration" /></ScrollReveal>
          <ScrollReveal delay={150}>
            <p className={label}>After the vows</p>
            <h2 className={`${heading} mt-2`}>Let’s Celebrate!</h2>
            <div className={shortLine} />
            <p className={strong}>{invitation.celebration.place}</p>
            <p className="mt-2 text-xl">{invitation.celebration.address}</p>
            <p className="mt-3 text-3xl text-[#7a5c45]">{invitation.celebration.time}</p>
            <p className="mt-1 max-w-md text-2xl leading-relaxed">{invitation.celebration.text}</p>
          </ScrollReveal>
        </div>
      </section>
 
      {/* ============ 5. IMPORTANT DETAILS ============ */}
      <section id="details" className={`${sectionBase} bg-[#edf0ea] text-center`}>
        <CornerBotanical side="left" />
        <ScrollReveal>
          <p className={label}>A few things to know</p>
          <h2 className={`${heading} mt-2`}>Important Details</h2>
          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
            {invitation.details.map((d) => (
              <div key={d.title} className="flex flex-col items-center border border-[#d3dcd1] bg-[#f4f6f2] px-4 py-10 text-xl leading-tight">
                <span className="mb-4 text-[#9fb0a2]"><Flourish /></span>
                <p>{d.title}</p>
                <p>{d.text}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>
 
      {/* ============ 6. RSVP (photo, then form + text) ============ */}
      <section id="rsvp" className={`${sectionBase} bg-[#f8f7f3]`}>
        <CornerBotanical side="right" />
        <div className="mx-auto grid max-w-5xl items-center gap-16 md:grid-cols-2">
          <ScrollReveal><OvalFrame src={invitation.photos.rsvp} alt="The couple" small /></ScrollReveal>
          <ScrollReveal delay={150}>
            <p className={label}>The honour of your reply</p>
            <h2 className={`${heading} mt-2`}>Kindly<br />RSVP</h2>
            <p className="mt-6 text-xl">
              Please let us know {invitation.rsvpBy ? `by ${invitation.rsvpBy} ` : ""}if you can join us.
            </p>
 
            {rsvp.sent ? (
              <p className="mt-8 border border-[#d9d1c7] bg-[#fffdf9] p-8 text-2xl">Thank you! We’ve received your answer.</p>
            ) : (
              <form onSubmit={rsvp.handleRsvp} className="mt-8 grid gap-6 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className={fieldLabel}>Full name</span>
                  <input required value={rsvp.form.name} onChange={(e) => rsvp.setForm({ ...rsvp.form, name: e.target.value })} className={field} />
                </label>
                <label className="block sm:col-span-2">
                  <span className={fieldLabel}>Email</span>
                  <input type="email" required value={rsvp.form.email} onChange={(e) => rsvp.setForm({ ...rsvp.form, email: e.target.value })} className={field} />
                </label>
                <label className="block sm:col-span-2">
                  <span className={fieldLabel}>Will you attend?</span>
                  {/* required + an empty first option → the browser won't submit until they pick one */}
                  <select required value={rsvp.attending} onChange={(e) => rsvp.setAttending(e.target.value as "" | "yes" | "no")} className={field}>
                    <option value="">Please select</option>
                    <option value="yes">Joyfully accepts</option>
                    <option value="no">Regretfully declines</option>
                  </select>
                </label>
 
                {/* Not coming → no need to ask how many */}
                {rsvp.attending !== "no" && (
                  <>
                    <label className="block">
                      <span className={fieldLabel}>Number of adults</span>
                      <input type="number" min={1} max={20} value={rsvp.form.adults} onChange={(e) => rsvp.setForm({ ...rsvp.form, adults: Number(e.target.value) })} className={field} />
                    </label>
                    <label className="block">
                      <span className={fieldLabel}>Number of children</span>
                      <input type="number" min={0} max={20} value={rsvp.form.children} onChange={(e) => rsvp.setForm({ ...rsvp.form, children: Number(e.target.value) })} className={field} />
                    </label>
                  </>
                )}
 
                <label className="block sm:col-span-2">
                  <span className={fieldLabel}>Dietary requirements or message</span>
                  <textarea rows={3} value={rsvp.form.message} onChange={(e) => rsvp.setForm({ ...rsvp.form, message: e.target.value })} className={field} />
                </label>
 
                {rsvp.error && <p className="text-red-700 sm:col-span-2">{rsvp.error}</p>}
 
                {/* disabled while sending → can't double-submit, no lift, dimmed */}
                <button disabled={rsvp.submitting} className={`${submitBtn} justify-self-start`}>
                  {rsvp.submitting ? "Sending…" : "Send RSVP"}
                </button>
              </form>
            )}
          </ScrollReveal>
        </div>
      </section>
 
      {/* ============ FOOTER ============ */}
      <footer className="border-t border-[#e4ddd3] bg-[#f6eeeb] px-6 py-16 text-center">
        <Divider />
        <p className="mt-6 text-xl uppercase tracking-[0.3em] md:text-2xl">We can’t wait to celebrate with you!</p>
      </footer>
    </div>
  );
}
 