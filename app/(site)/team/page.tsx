import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Tilt } from "@/components/motion/Tilt";
import { ButtonLink } from "@/components/ui/Button";
import { PageHead } from "@/components/ui/PageHead";
import { barbers } from "@/lib/data/barbers";
import { getService } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";

export const metadata: Metadata = { title: "The team" };

const week = [
  { day: 1, short: "Mon", long: "Monday" },
  { day: 2, short: "Tue", long: "Tuesday" },
  { day: 3, short: "Wed", long: "Wednesday" },
  { day: 4, short: "Thu", long: "Thursday" },
  { day: 5, short: "Fri", long: "Friday" },
  { day: 6, short: "Sat", long: "Saturday" },
];

export default function TeamPage() {
  return (
    <>
      <PageHead title="The team" lead="Three fictional barbers, each with their own strengths. Book one by name, or take the first chair that fits.">
        <ButtonLink href="/book?barber=any" variant="outline" arrow className="mt-6">Any available barber</ButtonLink>
      </PageHead>
      {barbers.map((barber, index) => (
        <section key={barber.id} aria-labelledby={`${barber.id}-name`} {...(index ? { "data-reveal": "sheet" } : {})} className={`${index ? "sheet" : ""} ${index % 2 ? "bg-alt" : ""}`}>
          <div className="wrap section-y grid items-center gap-8 md:grid-cols-2 lg:gap-20">
            <div data-reveal="wipe" className={index % 2 ? "md:order-2" : ""}>
              <Tilt max={6}>
                <div className="photo-drift relative aspect-square overflow-clip rounded-[12px]">
                  <Image src={barber.image} alt={barber.imageAlt} fill loading={index === 0 ? "eager" : "lazy"} sizes="(min-width: 1360px) 590px, (min-width: 768px) 46vw, 92vw" className="object-cover" />
                </div>
              </Tilt>
            </div>
            <div>
              <SplitHeading id={`${barber.id}-name`} text={barber.name} className="h2 !text-[clamp(56px,7vw,104px)] !leading-[0.9]" />
              <p className="mt-3 text-lg font-bold text-accent">{barber.role}</p>
              <p className="lead mt-3 max-w-[40ch]">{barber.bio}</p>
              <ul aria-label={`Sample working days for ${barber.name}`} className="mt-6 flex flex-wrap gap-1.5">
                {week.map(({ day, short, long }) => {
                  const working = Boolean(barber.shifts[day]?.length);
                  return (
                    <li key={day} className={`day-tag ${working ? "day-tag--on" : ""}`}>
                      <span aria-hidden="true">{short}</span>
                      <span className="sr-only">{long}: {working ? "working" : "day off"}</span>
                    </li>
                  );
                })}
              </ul>
              <ul aria-label={`Services with ${barber.name}`} className="mt-7 border-t border-control">
                {barber.serviceIds.map((id) => {
                  const service = getService(id)!;
                  return (
                    <li key={id} className="border-b border-line">
                      <Link href={`/book?service=${id}&barber=${barber.id}`} className="mini-row">
                        <span>{service.name}</span>
                        <span className="flex gap-4 tabular-nums"><span className="text-muted">{service.durationMins} min</span><span className="w-9 text-right font-bold">{formatPence(service.pricePence)}</span></span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <ButtonLink href={`/book?barber=${barber.id}`} arrow className="mt-8">Book with {barber.name}</ButtonLink>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
