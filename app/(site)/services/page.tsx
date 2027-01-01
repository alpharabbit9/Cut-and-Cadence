import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { ServiceMenu } from "@/components/sections/ServiceMenu";
import { PageHead } from "@/components/ui/PageHead";
import { Vector } from "@/components/ui/Vector";
import { getService } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";

export const metadata: Metadata = { title: "Services and sample prices" };

const guide = [
  { need: "Coils or short hair, tight at the sides", id: "fade" },
  { need: "Waves or curls that have lost their shape", id: "cut" },
  { need: "Longer hair you want to keep moving", id: "scissor" },
  { need: "A beard without a clear outline", id: "beard" },
  { need: "Hair and beard due at the same time", id: "package" },
  { need: "A recent cut that only needs tidying", id: "refresh" },
];

export default function ServicesPage() {
  return (
    <>
      <PageHead title="Services" lead="The price and time on each card are what you will see in the booking demo. All of them are sample values." />
      <section aria-label="Service menu" ><div className="wrap section-y !pt-10 lg:!pt-14"><ServiceMenu /></div></section>

      <section aria-labelledby="guide-title" data-reveal="sheet" className="sheet relative overflow-clip bg-alt">
        <Vector name="comb-lines" className="-bottom-6 -left-10 hidden aspect-[320/150] w-[460px] opacity-[0.16] lg:block" />
        <div className="wrap section-y relative grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
          <div>
            <SplitHeading id="guide-title" text="Not sure which one?" className="h2" />
            <p className="lead mt-5 max-w-[36ch]">Start from your hair and we will point you to a service.</p>
          </div>
          <ul className="border-t border-control">
            {guide.map(({ need, id }) => {
              const service = getService(id)!;
              return (
                <li key={id} className="border-b border-control" data-reveal="rise">
                  <Link href={`/book?service=${id}`} className="guide-row">
                    <span>{need}</span>
                    <span className="flex items-center justify-between gap-4 font-bold">
                      <span>{service.name}, <span className="tabular-nums">{formatPence(service.pricePence)}</span></span>
                      <ArrowRight aria-hidden="true" size={18} strokeWidth={2} className="shrink-0 text-accent" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="terms-title" data-reveal="sheet" className="sheet"><div className="wrap section-y">
        <SplitHeading id="terms-title" text="Before you confirm." className="h2" />
        <dl className="mt-8 grid gap-8 md:grid-cols-3 lg:gap-12">
          {[
            ["Sample deposit", "The demo shows a 20% deposit as an example. It is never collected."],
            ["Sample cancellation", "You can cancel a demo appointment at any time. A real studio would set its own fair terms."],
            ["Time at the chair", "A short clean-down follows every service. The calendar allows for it, so times do not run into each other."],
          ].map(([term, text]) => (
            <div key={term} data-reveal="rise" className="border-t-2 border-accent pt-5">
              <dt className="h3">{term}</dt>
              <dd className="mt-2 text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </div></section>
    </>
  );
}
