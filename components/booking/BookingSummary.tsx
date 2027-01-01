import { ChevronDown } from "lucide-react";
import Image from "next/image";
import type { Draft } from "@/lib/booking/reducer";
import { getBarber } from "@/lib/data/barbers";
import { getService } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";
import { dateKeyOf, formatShortDay, formatTime } from "@/lib/format/time";

export function BookingSummary({ draft, collapsible = false }: { draft: Draft; collapsible?: boolean }) {
  const service = getService(draft.serviceId);
  const barber = getBarber(draft.slot?.barberId ?? draft.barberChoice);
  const image = barber?.image ?? service?.image ?? "/images/studio-interior.webp";
  const rows = [
    ["Service", service?.name],
    ["Barber", barber?.name ?? (draft.barberChoice === "any" ? "Any available" : undefined)],
    ["Duration", service && `${service.durationMins} min`],
    ["Date", draft.slot && formatShortDay(dateKeyOf(draft.slot.startAtISO))],
    ["Time", draft.slot && `${formatTime(draft.slot.startAtISO)} UK`],
    ["Sample price", service && formatPence(service.pricePence)],
  ] as const;
  const list = (
    <dl>
      {rows.map(([term, value]) => (
        <div key={term} className="flex justify-between gap-4 border-t border-line py-2.5">
          <dt className="text-muted">{term}</dt>
          <dd className={`text-right tabular-nums ${value ? "font-bold" : "text-muted"}`}>{value ?? "Not chosen"}</dd>
        </div>
      ))}
    </dl>
  );

  if (collapsible) {
    return (
      <details className="summary-fold">
        <summary>
          <span className="font-bold">Your appointment</span>
          <span className="ml-auto text-muted">{service ? `${service.name}, ${formatPence(service.pricePence)}` : "Nothing chosen yet"}</span>
          <ChevronDown aria-hidden="true" size={20} strokeWidth={2} className="shrink-0" />
        </summary>
        <div className="pb-2">{list}</div>
      </details>
    );
  }
  return (
    <aside aria-label="Appointment summary" className="rounded-[12px] border border-line bg-surface p-5">
      <p className="label text-accent">Portfolio concept. No appointment reserved.</p>
      <div className="relative mt-4 aspect-[2/1] overflow-hidden rounded-[8px] bg-alt">
        <Image key={image} src={image} alt="" fill sizes="440px" className="filter-in object-cover object-[50%_25%]" />
      </div>
      <h2 className="h3 mb-3 mt-5">Appointment summary</h2>
      {list}
    </aside>
  );
}
