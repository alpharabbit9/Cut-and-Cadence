import Image from "next/image";
import Link from "next/link";
import { SectionHead } from "@/components/ui/SectionHead";
import { gallery } from "@/lib/data/gallery";

const picks = [
  { id: "craft", className: "md:col-span-7" },
  { id: "scissor", className: "md:col-span-5" },
  { id: "beard", className: "md:col-span-5" },
  { id: "chairside", className: "md:col-span-7" },
];

export function LookbookPreview() {
  return (
    <section aria-labelledby="work-title" data-reveal="sheet" className="sheet"><div className="wrap section-y">
      <SectionHead id="work-title" title="Good cuts. Considered details." lead="Sample photography generated for this concept. No real customers." link={{ href: "/gallery", label: "Open the lookbook" }} />
      <ul className="grid gap-5 md:grid-cols-12 lg:gap-6">
        {picks.map(({ id, className }) => {
          const item = gallery.find((entry) => entry.id === id)!;
          return (
            <li key={id} data-reveal="wipe" className={className}>
              <Link href={`/gallery#${id}`} className="look">
                <span className="look__media photo-drift">
                  <Image src={item.image} alt={item.alt} fill sizes="(min-width: 768px) 56vw, 92vw" className="object-cover" />
                </span>
                <span className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-bold">{item.label}</span>
                  <span className="text-[15px] text-muted">{item.detail}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div></section>
  );
}
