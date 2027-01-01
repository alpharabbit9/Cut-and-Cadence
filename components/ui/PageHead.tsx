import type { CSSProperties, ReactNode } from "react";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Vector } from "./Vector";

/** Opening block for the inner pages: one H1, one lead, optional aside. */
export function PageHead({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-line">
      <Vector name="cut-lines" className="-right-10 top-0 hidden aspect-[400/280] h-full bg-accent opacity-[0.16] md:block" />
      <div className="wrap relative grid gap-6 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16 lg:py-20">
        <SplitHeading as="h1" trigger="load" text={title} className="display" />
        <div className="rise-load" style={{ "--d": "0.2s" } as CSSProperties}>
          <p className="lead max-w-[46ch]">{lead}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
