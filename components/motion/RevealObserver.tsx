"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One observer for every scroll-triggered entrance. Elements opt in with
 * data-reveal; the animation itself lives in globals.css.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    (window as Window & { __ccReady?: boolean }).__ccReady = true;
    const targets = document.querySelectorAll("[data-reveal]:not([data-in])");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Anything already scrolled past is shown too, so jumps never leave gaps.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          entry.target.setAttribute("data-in", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
