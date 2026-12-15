"use client"; // uses the browser's IntersectionObserver, so it must run in the browser

import { useEffect, useRef, useState } from "react";

// Copy into apps/web/components/invite/Reveal.tsx
//
// Wrap anything in <Reveal> and it will fade in + rise 24px the first time
// it scrolls into view (0.85s, plays once).
//
//   <Reveal>...</Reveal>                     → fade + rise
//   <Reveal rotate={-5}>...</Reveal>         → polaroid: also turns from a bigger tilt to -5°
//   <Reveal delay={150}>...</Reveal>         → start 150ms later (for staggering)
//
// If the visitor's device has "reduce motion" switched on, everything is shown
// immediately with no movement (polaroids sit at their final tilt).

type Props = {
  children: React.ReactNode;
  className?: string;
  rotate?: number; // final resting angle in degrees (only for polaroids)
  delay?: number; // milliseconds
};

export default function Reveal({ children, className = "", rotate, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    // 1. Respect "reduce motion": show right away, no animation
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduceMotion(true);
      setVisible(true);
      return;
    }

    // 2. Watch the element; when ~15% of it is on screen, show it and stop watching
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // plays once, never again
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Polaroids start ~10° MORE tilted (in the same direction) and settle to `rotate`
  const startAngle = rotate === undefined ? 0 : rotate + (rotate < 0 ? -10 : 10);
  const angle = rotate === undefined ? 0 : visible ? rotate : startAngle;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: `translateY(${visible ? 0 : 24}px) rotate(${angle}deg)`,
        transition: reduceMotion
          ? "none"
          : `opacity 850ms ease-out ${delay}ms, transform 850ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
