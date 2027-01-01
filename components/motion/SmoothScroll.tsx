"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { useMediaQuery } from "./useMediaQuery";

/** Single Lenis instance for marketing pages. Not mounted under reduced motion. */
export function SmoothScroll() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  if (reduced) return null;
  return (
    <ReactLenis
      root
      options={{ autoRaf: true, lerp: 0.12, anchors: { offset: -104 }, smoothWheel: true, syncTouch: false, smoothKeyboard: false, stopInertiaOnNavigate: true, allowNestedScroll: true }}
    />
  );
}
