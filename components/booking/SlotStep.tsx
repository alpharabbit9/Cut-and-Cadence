import { CalendarX2, Zap } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { findFirstSlot, getBookableDates, getSlots, getWorkingRanges } from "@/lib/booking/availability";
import type { Slot } from "@/lib/booking/types";
import { getBarber } from "@/lib/data/barbers";
import { getService } from "@/lib/data/services";
import { dayParts, formatLongDay, formatShortDay, formatTime } from "@/lib/format/time";
import { SampleWaitlist } from "./SampleWaitlist";
import type { ScheduleProps, StepProps } from "./types";

const periods = [
  { name: "Morning", from: "00:00", to: "12:00" },
  { name: "Afternoon", from: "12:00", to: "17:00" },
  { name: "Evening", from: "17:00", to: "24:00" },
];

export function SlotStep({ draft, now, bookings, ignoreBookingId, dispatch, error, describedBy }: StepProps & ScheduleProps) {
  const service = getService(draft.serviceId)!;
  const barberChoice = draft.barberChoice!;
  const barber = getBarber(barberChoice);

  const week = useMemo(() => {
    const query = { service, barberChoice, now, bookings, ignoreBookingId };
    return {
      first: findFirstSlot(query),
      days: getBookableDates(now).map((dateKey) => ({
        dateKey,
        slots: getSlots({ ...query, dateKey }),
        dayOff: barber ? getWorkingRanges(barber, dateKey).length === 0 : false,
      })),
    };
  }, [service, barberChoice, barber, now, bookings, ignoreBookingId]);

  const selected = week.days.find((day) => day.dateKey === draft.dateKey) ?? week.days.find((day) => day.slots.length > 0) ?? week.days[0]!;
  const nextDay = week.days.find((day) => day.dateKey > selected.dateKey && day.slots.length > 0) ?? week.days.find((day) => day.slots.length > 0);
  const choose = (dateKey: string, slot: Slot) => dispatch({ type: "selectSlot", dateKey, slot });

  return (
    <div data-field="slot">
      {error}
      {week.first && (
        <button type="button" className="first-slot" onClick={() => choose(week.first!.dateKey, week.first!.slot)}>
          <Zap aria-hidden="true" size={20} strokeWidth={2} className="shrink-0 text-accent" />
          <span><span className="font-bold">First available:</span> {formatShortDay(week.first.dateKey)}, {formatTime(week.first.slot.startAtISO)} with {getBarber(week.first.slot.barberId)?.name}</span>
        </button>
      )}

      <fieldset className="mt-7">
        <legend className="h3">Select a date</legend>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {week.days.map(({ dateKey, slots, dayOff }) => {
            const { weekday, day, month } = dayParts(dateKey);
            const empty = slots.length === 0;
            return (
              <label key={dateKey} className="date-tile" data-empty={empty || undefined}>
                <input type="radio" name="date" value={dateKey} checked={selected.dateKey === dateKey} onChange={() => dispatch({ type: "setDate", dateKey })} className="option__input" aria-label={`${formatLongDay(dateKey)}, ${empty ? (dayOff ? "day off" : "no sample times") : `${slots.length} sample times`}`} />
                <span className="text-sm font-semibold">{weekday}</span>
                <span className="font-display text-[34px] font-bold leading-none tabular-nums">{day}</span>
                <span className="text-sm">{empty ? (dayOff ? "Off" : "Full") : month}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-8" aria-describedby={describedBy}>
        <legend className="h3">Choose a sample time</legend>
        <p className="mt-1 text-[15px] text-muted">{formatLongDay(selected.dateKey)}. Times shown in UK time.</p>
        {selected.slots.length === 0 ? (
          <div className="empty-day">
            <CalendarX2 aria-hidden="true" size={28} strokeWidth={1.75} className="shrink-0 text-accent" />
            <div>
              <p className="font-bold">No sample slots on this date. Try the next available day.</p>
              <p className="mt-1 text-[15px] text-muted">{barber && selected.dayOff ? `${barber.name} is not in the sample rota on this day.` : "Every sample time on this day is taken."}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {nextDay && <Button variant="outline" onClick={() => dispatch({ type: "setDate", dateKey: nextDay.dateKey })}>Go to {formatShortDay(nextDay.dateKey)}</Button>}
                {barber && <Button variant="outline" onClick={() => dispatch({ type: "selectBarber", barberChoice: "any" })}>Show any available barber</Button>}
              </div>
            </div>
          </div>
        ) : (
          periods.map(({ name, from, to }) => {
            const slots = selected.slots.filter((slot) => formatTime(slot.startAtISO) >= from && formatTime(slot.startAtISO) < to);
            if (slots.length === 0) return null;
            return (
              <div key={name} role="group" aria-label={name} className="mt-5">
                <p aria-hidden="true" className="label text-accent">{name}</p>
                <div className="time-grid">
                  {slots.map((slot) => (
                    <label key={slot.startAtISO} className="time-tile">
                      <input type="radio" name="time" value={slot.startAtISO} checked={draft.slot?.startAtISO === slot.startAtISO} onChange={() => choose(selected.dateKey, slot)} className="option__input" />
                      <span className="text-[17px] font-bold tabular-nums">{formatTime(slot.startAtISO)}</span>
                      {!barber && <span className="text-[13px] leading-tight"><span className="sr-only">with </span>{getBarber(slot.barberId)?.name}</span>}
                    </label>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </fieldset>
      <SampleWaitlist key={selected.dateKey} dates={week.days.map((day) => day.dateKey)} initialDate={selected.dateKey} />
    </div>
  );
}
