import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SplitHeading } from "@/components/motion/SplitHeading";

/** Section title with an optional link held on the same baseline. */
export function SectionHead({ id, title, lead, link }: { id: string; title: string; lead?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        <SplitHeading id={id} text={title} className="h2" />
        {lead && <p className="lead mt-4 max-w-[52ch]" data-reveal="rise">{lead}</p>}
      </div>
      {link && (
        <Link href={link.href} className="arrow-link shrink-0">
          {link.label} <ArrowRight aria-hidden="true" size={18} strokeWidth={2} />
        </Link>
      )}
    </div>
  );
}
