"use client"; // uses the browser's IntersectionObserver, so it must run in the browser

import { useEffect, useRef, useState } from "react";

// NEW FILE: apps/web/components/invite/ScrollReveal.tsx
// (Your Reveal.tsx stays as it is — Midnight Satin keeps using it.)
//
// Wrap something and it animates ONCE, the first time it scrolls into view:
//
//   <ScrollReveal>...</ScrollReveal>                → "rise":  fades in + slides up 22px
//   <ScrollReveal effect="grow">...</ScrollReveal>  → "grow":  fades in + grows from 90% to 100%
//   <ScrollReveal delay={150}>...</ScrollReveal>    → starts 150ms later (photo first, then text)
//
// Fade = 0.8s, movement = 0.9s, both with a smooth ease-out.
// "Reduce motion" switched on → shown straight away, nothing moves.

type Props = {
  children?: React.ReactNode;
  effect?: "rise" | "grow";
  delay?: number;       // milliseconds
  className?: string;
};

// What the element looks like BEFORE it's revealed. After: opacity 1, no transform.
const hidden = {
  rise: "translateY(22px)",
  grow: "scale(0.9)",
};

export default function ScrollReveal({ children, effect = "rise", delay = 0, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // IntersectionObserver = the browser tells us when the element enters the screen.
    // threshold 0.15 → "when 15% of it is visible".
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // stop watching → it never replays
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect(); // clean up if the page closes first
  }, []);

  return (
    <div
      ref={ref}
      // "Reduce motion" is handled by CSS, not JavaScript:
      //   motion-reduce:…  = only when the device has "reduce motion" switched on
      //   the "!" at the end = !important → beats the inline style below
      // So those visitors see the content right away, with no fade and no movement.
      className={`${className} motion-reduce:opacity-100! motion-reduce:transform-none! motion-reduce:transition-none!`}
      style={{
        // React only changes these two values. The CSS "transition" below does the animation:
        // whenever opacity/transform change, the browser slides between old and new value.
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : hidden[effect],
        transition: `opacity 0.8s ease-out ${delay}ms, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
