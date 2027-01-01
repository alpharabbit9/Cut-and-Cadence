"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery } from "@/components/motion/useMediaQuery";

const ToolCanvas = dynamic(() => import("./ToolCanvas"), { ssr: false });

function canRender() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return false;
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

/**
 * Turntable of barber tools that follows the steps in `stepsId`. `children` is the still
 * version: it is what phones, reduced motion, Save-Data and browsers without WebGL keep.
 * The 3D code is only fetched when the section is close.
 */
export function ToolScene({ stepsId, children }: { stepsId: string; children: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const suitable = useMediaQuery("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!suitable || !wrapper.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      setNear(canRender());
    }, { rootMargin: "500px 0px" });
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, [suitable]);

  // Where the middle of the window sits among the steps: 0 is the first, 2 the last.
  useEffect(() => {
    const steps = document.getElementById(stepsId);
    if (!steps) return;
    const count = steps.children.length;
    const measure = () => {
      const box = steps.getBoundingClientRect();
      const position = ((window.innerHeight / 2 - box.top) / box.height) * count - 0.5;
      progress.current = Math.min(count - 1, Math.max(0, position));
      const active = String(Math.round(progress.current));
      if (steps.dataset.active !== active) steps.dataset.active = active;
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [stepsId]);

  const live = suitable && near;
  return (
    <div ref={wrapper} className="tool-scene" data-live={live && ready}>
      <div className="tool-scene__still">{children}</div>
      {live && <div className="tool-scene__canvas"><ToolCanvas progress={progress} onReady={() => setReady(true)} onLost={() => { setReady(false); setNear(false); }} /></div>}
    </div>
  );
}
