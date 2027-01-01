import { UsersRound } from "lucide-react";
import Image from "next/image";
import { findFirstSlot } from "@/lib/booking/availability";
import { barbers } from "@/lib/data/barbers";
import { getService } from "@/lib/data/services";
import { formatShortDay, formatTime } from "@/lib/format/time";
import type { ScheduleProps, StepProps } from "./types";

export function BarberStep({ draft, now, bookings, ignoreBookingId, dispatch, error, describedBy }: StepProps & ScheduleProps) {
  const service = getService(draft.serviceId)!;
  const firstTime = (barberChoice: string) => {
    const first = findFirstSlot({ service, barberChoice, now, bookings, ignoreBookingId });
    if (!first) return "No sample times this week";
    return <>First sample time: <span className="whitespace-nowrap">{formatShortDay(first.dateKey)}, {formatTime(first.slot.startAtISO)}</span></>;
  };
  const input = (value: string, disabled = false) => (
    <input type="radio" name="barber" value={value} disabled={disabled} checked={draft.barberChoice === value} onChange={() => dispatch({ type: "selectBarber", barberChoice: value })} className="option__input" />
  );

  return (
    <fieldset data-field="barber" aria-describedby={describedBy}>
      <legend className="sr-only">Barber</legend>
      {error}
      <div className="grid gap-3 xl:grid-cols-2">
        <label className="option">
          {input("any")}
          <span className="grid size-[76px] shrink-0 place-items-center rounded-[8px] bg-alt text-accent sm:size-[88px]"><UsersRound aria-hidden="true" size={32} strokeWidth={1.75} /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-2xl font-bold leading-tight">Any available</span>
            <span className="mt-0.5 block text-[15px] leading-snug text-muted">You will see who it is before you confirm.</span>
            <span className="mt-1 block text-[15px] font-semibold leading-snug">{firstTime("any")}</span>
          </span>
        </label>
        {barbers.map((barber) => {
          const eligible = service.eligibleBarberIds.includes(barber.id);
          return (
            <label key={barber.id} className="option" data-disabled={!eligible || undefined}>
              {input(barber.id, !eligible)}
              <Image src={barber.image} alt="" width={88} height={88} className="size-[76px] shrink-0 rounded-[8px] object-cover sm:size-[88px]" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl font-bold leading-tight">{barber.name}</span>
                <span className="mt-0.5 block text-[15px] leading-snug text-muted">{barber.role}</span>
                <span className="mt-1 block text-[15px] font-semibold leading-snug">{eligible ? firstTime(barber.id) : `Does not offer ${service.name}`}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
