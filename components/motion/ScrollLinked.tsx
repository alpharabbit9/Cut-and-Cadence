import type { ReactNode } from "react";

/*
 * Scroll-linked effects driven by CSS view timelines (see globals.css).
 * They need no script, run off the main thread, and stay still where the
 * browser lacks scroll timelines or the visitor prefers reduced motion.
 */
type Props = { children?: ReactNode; className?: string };

/** Drifts its content by up to 12px while it crosses the viewport. */
export function Parallax({ children, className }: Props) {
  return <div className={className}><div className="scroll-drift h-full">{children}</div></div>;
}

/** Turns its content through 20 degrees of scroll. */
export function ScrollTurn({ children, className }: Props) {
  return <div className={className}><div className="scroll-turn h-full">{children}</div></div>;
}

/** A vertical rule that draws itself as the list beside it scrolls past. */
export function ScrollRule({ children, className = "" }: Props) {
  return (
    <div className={`scroll-rule relative ${className}`}>
      <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-px bg-line" />
      <span aria-hidden="true" className="scroll-rule__line absolute bottom-0 left-0 top-0 w-0.5 origin-top bg-accent" />
      {children}
    </div>
  );
}
