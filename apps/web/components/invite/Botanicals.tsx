import Image from "next/image";
import ScrollReveal from "./ScrollReveal";
 
// NEW FILE: apps/web/components/invite/Botanicals.tsx
// The drawings used by the Botanical Oval design. All are plain SVG (no image files):
//   <LeafSprig />        a small stem with leaves + buds (sits on the photo frames, NEVER moves)
//   <CornerBotanical />  the faint wildflower in a corner of each section (scales in once)
//   <OvalFrame />        the double oval photo frame with two leaf sprigs
//   <Flourish />         the little 4-petal icon on the "Important Details" cards
//   <Divider />          ——— ✦ ———
//
// "stroke=currentColor" = the line takes the CSS text colour, so text-[#9fb0a2] colours it.
 
// ---------- One leaf ----------
// Drawn pointing right from (0,0); "transform" moves it to (x,y) and turns it.
function Leaf({ x, y, angle, size = 1 }: { x: number; y: number; angle: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path d="M0 0 C5 -6 13 -6 18 0 C13 6 5 6 0 0 Z" />
      <path d="M0 0 L15 0" /> {/* the middle vein */}
    </g>
  );
}
 
// ---------- Leaf sprig (on the frames + logo) ----------
export function LeafSprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 50 100" fill="none" stroke="currentColor" strokeWidth={0.9} className={className} aria-hidden>
      <path d="M24 98 C22 72 27 42 23 6" />           {/* main stem */}
      <Leaf x={24} y={80} angle={-150} />
      <Leaf x={24} y={66} angle={-30} />
      <Leaf x={25} y={50} angle={-155} size={0.9} />
      <Leaf x={25} y={36} angle={-35} size={0.9} />
      <Leaf x={24} y={20} angle={-140} size={0.75} />
      <path d="M25 58 C33 56 38 60 42 62" />          {/* tendril with a bud */}
      <circle cx={43} cy={62.5} r={1.6} />
      <path d="M23 26 C17 24 12 27 9 30" />
      <circle cx={8} cy={31} r={1.6} />
      <circle cx={23} cy={5} r={1.6} />
    </svg>
  );
}
 
// ---------- Faint wildflower for a section corner ----------
// side="left"  → bottom-left corner     side="right" → top-right corner (hanging down)
//
// ⚠️ Two layers on purpose:
//   outer <ScrollReveal effect="grow"> → owns the ANIMATED transform (scale 0.9 → 1)
//   inner <svg className="rotate-…">  → owns the STATIC rotation
// If both were on one element, the animation's "transform" would overwrite the rotation.
export function CornerBotanical({ side }: { side: "left" | "right" }) {
  const position = side === "left" ? "bottom-0 left-4 md:left-12" : "top-0 right-4 md:right-12";
  const rotation = side === "left" ? "rotate-[8deg]" : "rotate-[168deg]";
  return (
    <ScrollReveal effect="grow" className={`pointer-events-none absolute ${position}`}>
      <svg viewBox="0 0 100 130" fill="none" stroke="currentColor" strokeWidth={0.6}
        className={`h-28 w-24 text-[#bdb8ae] opacity-70 md:h-36 md:w-28 ${rotation}`} aria-hidden>
        <path d="M50 128 C48 92 40 60 28 18" />
        <path d="M50 128 C56 96 66 70 80 34" />
        <path d="M50 128 C51 102 53 80 56 48" />
        <Leaf x={46} y={100} angle={-160} size={0.6} />
        <Leaf x={43} y={78} angle={-20} size={0.55} />
        <Leaf x={38} y={58} angle={-170} size={0.5} />
        <Leaf x={33} y={38} angle={-30} size={0.45} />
        <Leaf x={58} y={96} angle={-20} size={0.6} />
        <Leaf x={64} y={76} angle={-160} size={0.55} />
        <Leaf x={70} y={58} angle={-15} size={0.5} />
        <Leaf x={53} y={86} angle={-60} size={0.45} />
        <circle cx={28} cy={16} r={2.2} />
        <circle cx={81} cy={32} r={2.2} />
        <circle cx={56} cy={46} r={1.8} />
      </svg>
    </ScrollReveal>
  );
}
 
// ---------- Oval photo frame ----------
// No src → the "ADD YOUR PHOTO HERE" placeholder from your mockup.
export function OvalFrame({ src, alt, small = false }: { src?: string; alt: string; small?: boolean }) {
  return (
    <div className={`relative mx-auto aspect-[7/9] ${small ? "w-[190px] md:w-[200px]" : "w-[220px] md:w-[245px]"}`}>
      {/* rounded-[50%] on a rectangle = an ellipse */}
      <div className="absolute inset-0 rounded-[50%] border border-[#b9a28c]" />
      <div className="absolute inset-[6px] overflow-hidden rounded-[50%] border border-[#e3d8cc] bg-[#fcfbf8]">
        {src ? (
          <Image src={src} alt={alt} fill className="object-cover" sizes="245px" unoptimized={src.startsWith("http")} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#7a5c45]">
            <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden>
              <path d="M4 7h3l2-2h6l2 2h3v12H4Z" />
              <circle cx={12} cy={13} r={3.2} />
            </svg>
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em]">Add your photo here</span>
          </div>
        )}
      </div>
      {/* Static leaf sprigs: top-left and bottom-right. No animation of their own. */}
      <LeafSprig className="absolute -left-7 -top-12 w-12 -rotate-[15deg] text-[#9fb0a2]" />
      <LeafSprig className="absolute -bottom-12 -right-8 w-12 rotate-[165deg] text-[#9fb0a2]" />
    </div>
  );
}
 
// ---------- 4-petal icon (details cards) ----------
export function Flourish() {
  return (
    <svg viewBox="0 0 30 30" width={28} height={28} fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden>
      {[0, 90, 180, 270].map((a) => (
        <ellipse key={a} cx={15} cy={8.5} rx={3.6} ry={5.8} transform={`rotate(${a} 15 15)`} />
      ))}
      <circle cx={15} cy={15} r={1.4} />
    </svg>
  );
}
 
// ---------- ——— ✦ ——— ----------
export function Divider() {
  return (
    <div className="flex items-center justify-center gap-3 text-[#b9a28c]" aria-hidden>
      <span className="h-px w-16 bg-current" />
      <span className="text-sm">✦</span>
      <span className="h-px w-16 bg-current" />
    </div>
  );
}
 