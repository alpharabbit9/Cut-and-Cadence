"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/** Pointer-following CSS 3D tilt with a light that tracks the cursor. Mouse only; the stylesheet ignores it under reduced motion. */
export function Tilt({ max = 3, className = "", children }: { max?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    ref.current.style.setProperty("--ry", `${(x * max * 2).toFixed(2)}deg`);
    ref.current.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    ref.current.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    ref.current.style.setProperty("--rx", `${(-y * max * 2).toFixed(2)}deg`);
  };
  const reset = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <div ref={ref} className={`tilt ${className}`} style={{ "--rx": "0deg", "--ry": "0deg" } as CSSProperties} onPointerMove={move} onPointerLeave={reset}>
      <div className="tilt__inner">{children}<span aria-hidden="true" className="tilt__glare" /></div>
    </div>
  );
}
