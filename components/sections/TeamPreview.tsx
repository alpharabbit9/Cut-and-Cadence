import Image from "next/image";
import type { CSSProperties } from "react";
import { Tilt } from "@/components/motion/Tilt";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHead } from "@/components/ui/SectionHead";
import { barbers } from "@/lib/data/barbers";

export function TeamPreview() {
  return (
    <section aria-labelledby="team-title" data-reveal="sheet" className="sheet bg-alt">
      <div className="wrap section-y">
        <SectionHead id="team-title" title="Meet the hands behind the craft." link={{ href: "/team", label: "See every profile" }} />
        <ul className="grid gap-x-5 gap-y-10 md:grid-cols-3 lg:gap-x-6">
          {barbers.map((barber, index) => (
            <li key={barber.id} data-reveal="card" style={{ "--d": `${index * 0.1}s` } as CSSProperties} className="team-card">
              <Tilt max={6}>
                <div className="team-card__media photo-drift">
                  <Image src={barber.image} alt={barber.imageAlt} fill sizes="(min-width: 768px) 32vw, 92vw" className="object-cover" />
                </div>
              </Tilt>
              <h3 className="mt-5 font-display text-[44px] font-bold uppercase leading-none">{barber.name}</h3>
              <p className="mt-1 font-semibold">{barber.role}</p>
              <p className="text-muted">{barber.specialties.join(", ")}</p>
              <ButtonLink href={`/book?barber=${barber.id}`} variant="outline" arrow className="mt-5">Book with {barber.name}</ButtonLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
