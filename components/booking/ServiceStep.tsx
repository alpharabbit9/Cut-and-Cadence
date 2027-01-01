import Image from "next/image";
import { services } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";
import type { StepProps } from "./types";

export function ServiceStep({ draft, dispatch, error, describedBy }: StepProps) {
  return (
    <fieldset data-field="service" aria-describedby={describedBy}>
      <legend className="sr-only">Service</legend>
      {error}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {services.map((service) => (
          <label key={service.id} className="option">
            <input type="radio" name="service" value={service.id} checked={draft.serviceId === service.id} onChange={() => dispatch({ type: "selectService", serviceId: service.id })} className="option__input" />
            <Image src={service.image} alt="" width={88} height={88} className="size-[76px] shrink-0 rounded-[8px] object-cover sm:size-[88px]" />
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-display text-2xl font-bold leading-tight">{service.name}</span>
                <span className="text-lg font-bold tabular-nums">{formatPence(service.pricePence)}</span>
              </span>
              <span className="mt-0.5 block text-[15px] leading-snug text-muted">{service.description}</span>
              <span className="mt-1 block text-[15px] font-semibold tabular-nums">{service.durationMins} min</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
