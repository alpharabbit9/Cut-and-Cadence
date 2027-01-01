"use client";

import { LazyMotion, useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useRef, type ReactNode } from "react";

const loadFeatures = () => import("./features").then((module) => module.default);

type Props = { children?: ReactNode; className?: string };

/** Drifts its content by up to 12px while the section crosses the viewport. */
export function Parallax({ children, className, distance = 12 }: Props & { distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={ref} className={className}>
        <m.div className="h-full" style={reduced ? undefined : { y }}>{children}</m.div>
      </div>
    </LazyMotion>
  );
}

/** Turns its content through 20 degrees of scroll. */
export function ScrollTurn({ children, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-10, 10]);
  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={ref} className={className}>
        <m.div className="h-full" style={reduced ? undefined : { rotate }}>{children}</m.div>
      </div>
    </LazyMotion>
  );
}

/** A vertical rule that draws itself as the list beside it scrolls past. */
export function ScrollRule({ children, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  return (
    <LazyMotion features={loadFeatures} strict>
      <div ref={ref} className={`relative ${className ?? ""}`}>
        <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-px bg-line" />
        <m.span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-0.5 origin-top bg-accent" style={reduced ? undefined : { scaleY: scrollYProgress }} />
        {children}
      </div>
    </LazyMotion>
  );
}
