import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SectionHead } from "@/components/ui/SectionHead";
import { services } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";
import { ServiceCard } from "./ServiceCard";

export function ServicePreview() {
  return (
    <section aria-labelledby="services-title" className="section-plain"><div className="wrap section-y">
      <SectionHead id="services-title" title="Find your cut." link={{ href: "/services", label: "See the full menu" }} />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {services.slice(0, 3).map((service, index) => (
          <li key={service.id} data-reveal="card" style={{ "--d": `${index * 0.1}s` } as CSSProperties} className="sm:max-lg:last:col-span-2">
            <ServiceCard service={service} />
          </li>
        ))}
      </ul>
      <ul className="mt-8 border-t border-line lg:mt-12">
        {services.slice(3).map((service) => (
          <li key={service.id} className="border-b border-line" data-reveal="rise">
            <Link href={`/book?service=${service.id}`} className="menu-row">
              <span className="h3">{service.name}</span>
              <span className="col-span-2 text-muted max-md:row-start-2 md:col-span-1">{service.description}</span>
              <span className="flex items-center gap-3 justify-self-end sm:gap-5 font-bold tabular-nums">
                <span className="whitespace-nowrap">{service.durationMins} min</span>
                <span>{formatPence(service.pricePence)}</span>
                <ArrowRight aria-hidden="true" size={18} strokeWidth={2} className="text-accent max-sm:hidden" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div></section>
  );
}
