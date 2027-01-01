import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Vector } from "@/components/ui/Vector";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { disclosure, navLinks } from "@/lib/data/site";
import { openingHours } from "@/lib/data/schedule";
import { FooterLogo } from "./Brand";

/** The booking page passes `compact`, since a booking CTA there would lead nowhere new. */
export function Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer data-reveal="sheet" className="sheet on-forest relative overflow-clip bg-canvas text-ink print:hidden">
      <Vector name="cut-lines" className="-right-10 top-0 hidden aspect-[400/280] w-[520px] bg-accent opacity-20 md:block" />
      <div className="wrap relative section-y">
        {!compact && (
          <div className="mb-12 flex flex-col items-start justify-between gap-8 border-b border-line pb-12 lg:flex-row lg:items-end lg:pb-16">
            <SplitHeading text="Make time for a better cut." className="h2 max-w-[18ch]" />
            <ButtonLink href="/book" arrow>Book a chair</ButtonLink>
          </div>
        )}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr] lg:gap-16">
          <FooterLogo />
          <nav aria-label="Footer">
            <h2 className="label text-muted">Explore</h2>
            <ul className="mt-3">
              {[...navLinks, { href: "/book", label: "Book a chair" }, { href: "/studio-preview", label: "Owner preview" }].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-link inline-flex min-h-11 items-center lg:min-h-9">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="label text-muted">Sample studio hours</h2>
            <dl className="mt-4 space-y-2 tabular-nums">
              {openingHours.map(({ days, hours }) => (
                <div key={days} className="flex justify-between gap-4 border-b border-line pb-2">
                  <dt>{days}</dt>
                  <dd className="text-muted">{hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <p className="mt-12 max-w-[72ch] text-sm leading-relaxed text-muted">{disclosure.footer}</p>
      </div>
    </footer>
  );
}
