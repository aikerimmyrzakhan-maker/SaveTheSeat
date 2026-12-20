import { API_URL } from "@/lib/api";
// Same fields as InvitationOut in the API
export type InvitationData = {
  couple_names: string | null;
  event_date: string | null;     // "2027-06-12"
  ceremony_place: string | null; // "St. Mary's Church, 123 Wedding Lane"
  ceremony_time: string | null;  // "14:00"
  party_place: string | null;
  party_time: string | null;
  rsvp_by: string | null;
  // personal texts (optional: empty → the design shows its own demo text)
  story: string | null;
  celebration_text: string | null;
  dress_code: string | null;
  parking: string | null;
  accommodation: string | null;
  photos?: Record<string, string>; 
};

export type DesignProps = {
  data?: InvitationData; // no data → the design shows its demo couple (template preview)
  slug?: string;         // "lena-jonas" → the RSVP form saves to this couple. No slug → demo only.
};

// ---------- Helpers every design can use ----------

// "Lena & Jonas" → "L & J"
export function initials(names: string) {
  return names
    .split("&")
    .map((n) => n.trim().charAt(0).toUpperCase())
    .join(" & ");
}

// "2027-06-12" → "12 · 06 · 2027"
export function dotDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d} · ${m} · ${y}`;
}

// "2027-06-12" → "Saturday, June 12, 2027"
export function longDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
}

// "2027-05-15" → "May 15, 2027"
export function shortDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

// "14:00" → "2:00 PM"
export function time12(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// "St. Mary's Church, 123 Wedding Lane" → { name: "St. Mary's Church", address: "123 Wedding Lane" }
export function splitPlace(place: string) {
  const i = place.indexOf(",");
  if (i === -1) return { name: place, address: "" };
  return { name: place.slice(0, i).trim(), address: place.slice(i + 1).trim() };
}

// The couple's photo for this spot, or the design's stock photo if they didn't upload one.
// photo(data, "hero", "/invite/couple.jpg")
export function photo(data: InvitationData | undefined, spot: string, stock: string) {
  
const path = data?.photos?.[spot];
  
return path ? `${API_URL}/${path}` : stock;
}
