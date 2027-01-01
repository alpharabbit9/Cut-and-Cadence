import { ArrowUpRight, Clock3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Tilt } from "@/components/motion/Tilt";
import { getBarber } from "@/lib/data/barbers";
import { categoryLabels } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";
import type { Service } from "@/lib/booking/types";

const sizes = "(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw";

function Meta({ service }: { service: Service }) {
  return (
    <span className="flex items-center gap-3 font-bold tabular-nums">
      <Clock3 aria-hidden="true" size={18} strokeWidth={2} />
      {service.durationMins} min
      <span aria-hidden="true" className="h-4 w-px bg-current opacity-60" />
      {formatPence(service.pricePence)}
    </span>
  );
}

/** Photo-led card for the homepage. */
export function ServiceCard({ service }: { service: Service }) {
  return (
    <Tilt max={7} className="h-full">
      <Link href={`/book?service=${service.id}`} className="service-card on-forest">
        <span className="service-card__media photo-drift">
          <Image src={service.image} alt="" fill sizes={sizes} className="object-cover" />
        </span>
        <span aria-hidden="true" className="card-arrow absolute right-5 top-5"><ArrowUpRight size={20} strokeWidth={2} /></span>
        <span className="service-card__body">
          <span className="label block text-accent">{categoryLabels[service.category]}</span>
          <span className="mt-1.5 block font-display text-[40px] font-bold uppercase leading-none">{service.name}</span>
          <span className="mt-2 block leading-snug">{service.description}</span>
          <span className="mt-4 flex border-t border-line pt-4"><Meta service={service} /></span>
          <span className="sr-only">Book this service</span>
        </span>
      </Link>
    </Tilt>
  );
}

/** Full-detail card for the services page. */
export function ServiceMenuCard({ service }: { service: Service }) {
  const names = service.eligibleBarberIds.map((id) => getBarber(id)?.name).join(", ");
  return (
    <Tilt max={4} className="h-full"><Link href={`/book?service=${service.id}`} className="menu-card">
      <span className="relative block aspect-[5/4] overflow-clip rounded-t-[11px]">
        <Image src={service.image} alt={service.imageAlt} fill sizes={sizes} className="object-cover" />
      </span>
      <span className="flex flex-1 flex-col p-5 lg:p-6">
        <span className="label text-accent">{categoryLabels[service.category]}</span>
        <span className="mt-1 flex items-start justify-between gap-4">
          <span className="h3">{service.name}</span>
          <span aria-hidden="true" className="card-arrow shrink-0"><ArrowUpRight size={20} strokeWidth={2} /></span>
        </span>
        <span className="mt-2 block">{service.description}</span>
        <span className="mb-5 mt-3 block text-[15px] leading-normal text-muted">
          <span className="font-semibold text-ink">Good for:</span> {service.goodFor}
          <br />
          <span className="font-semibold text-ink">With:</span> {names}
        </span>
        <span className="mt-auto flex border-t border-line pt-4"><Meta service={service} /></span>
        <span className="sr-only">Book this service</span>
      </span>
    </Link></Tilt>
  );
}
