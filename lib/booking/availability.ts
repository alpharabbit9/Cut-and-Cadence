import { addMinutes } from "date-fns/addMinutes";
import { barbers, getBarber } from "@/lib/data/barbers";
import { busyTemplate, lunchBreaks, shopHours } from "@/lib/data/schedule";
import { addDaysToKey, isDateKey, londonDateKey, londonInstant, weekdayOf } from "@/lib/format/time";
import type { Barber, BarberChoice, DemoBlock, DemoBooking, Service, Slot } from "./types";

export const SLOT_STEP_MINS = 15;
export const BOOKABLE_DAYS = 7;

type Range = { start: number; end: number };

/** Half-open [start, end) overlap: touching ranges do not collide. */
export const overlaps = (a: Range, b: Range) => a.start < b.end && b.start < a.end;

/** The next seven open shop days, starting tomorrow in UK time. */
export function getBookableDates(now: Date, count = BOOKABLE_DAYS) {
  const dates: string[] = [];
  for (let key = addDaysToKey(londonDateKey(now), 1); dates.length < count; key = addDaysToKey(key, 1)) {
    if (shopHours[weekdayOf(key)]) dates.push(key);
  }
  return dates;
}

/** Invented breaks and busy periods for one barber on one day. */
export function getFixtureBlocks(barberId: string, dateKey: string): DemoBlock[] {
  const weekday = weekdayOf(dateKey);
  const block = (kind: DemoBlock["kind"]) => ({ start, end }: { start: string; end: string }): DemoBlock => ({
    barberId,
    kind,
    startAtISO: londonInstant(dateKey, start).toISOString(),
    endAtISO: londonInstant(dateKey, end).toISOString(),
  });
  const lunch = lunchBreaks[barberId];
  return [...(lunch ? [lunch].map(block("break")) : []), ...(busyTemplate[barberId]?.[weekday] ?? []).map(block("busy"))];
}

/** Shift hours clipped to shop hours, as UTC ranges. */
export function getWorkingRanges(barber: Barber, dateKey: string): Range[] {
  const weekday = weekdayOf(dateKey);
  const shop = shopHours[weekday];
  if (!shop) return [];
  const open = londonInstant(dateKey, shop.start).getTime();
  const close = londonInstant(dateKey, shop.end).getTime();
  return (barber.shifts[weekday] ?? [])
    .map((shift) => ({
      start: Math.max(open, londonInstant(dateKey, shift.start).getTime()),
      end: Math.min(close, londonInstant(dateKey, shift.end).getTime()),
    }))
    .filter((range) => range.start < range.end);
}

export type SlotQuery = {
  service: Service;
  barberChoice: BarberChoice;
  dateKey: string;
  now: Date;
  /** Appointments already made in this demo session. */
  bookings?: DemoBooking[];
  /** A booking being moved does not block its own time. */
  ignoreBookingId?: string;
};

function slotsForBarber(barber: Barber, { service, dateKey, now, bookings = [], ignoreBookingId }: SlotQuery): Slot[] {
  const taken: Range[] = [
    ...getFixtureBlocks(barber.id, dateKey).map((b) => ({ start: Date.parse(b.startAtISO), end: Date.parse(b.endAtISO) })),
    ...bookings
      .filter((b) => b.barberId === barber.id && b.status === "sample-confirmed" && b.id !== ignoreBookingId)
      .map((b) => ({ start: Date.parse(b.startAtISO), end: Date.parse(b.occupiedUntilISO) })),
  ];
  const slots: Slot[] = [];
  for (const range of getWorkingRanges(barber, dateKey)) {
    for (let start = new Date(range.start); ; start = addMinutes(start, SLOT_STEP_MINS)) {
      const finish = addMinutes(start, service.durationMins);
      const occupied = { start: start.getTime(), end: addMinutes(finish, service.bufferMins).getTime() };
      if (occupied.end > range.end) break;
      if (occupied.start <= now.getTime() || taken.some((other) => overlaps(occupied, other))) continue;
      slots.push({
        barberId: barber.id,
        startAtISO: start.toISOString(),
        finishAtISO: finish.toISOString(),
        occupiedUntilISO: new Date(occupied.end).toISOString(),
      });
    }
  }
  return slots;
}

/**
 * Sample slots in time order. "any" returns one slot per start time, assigned
 * to the first free eligible barber by id, so the name never changes later.
 */
export function getSlots(query: SlotQuery): Slot[] {
  const { service, barberChoice, dateKey, now } = query;
  if (!isDateKey(dateKey) || Number.isNaN(now.getTime())) return [];
  const eligible = barbers
    .filter((barber) => service.eligibleBarberIds.includes(barber.id) && (barberChoice === "any" || barber.id === barberChoice))
    .sort((a, b) => a.id.localeCompare(b.id));
  const byStart = new Map<string, Slot>();
  for (const slot of eligible.flatMap((barber) => slotsForBarber(barber, query))) {
    if (!byStart.has(slot.startAtISO)) byStart.set(slot.startAtISO, slot);
  }
  return [...byStart.values()].sort((a, b) => a.startAtISO.localeCompare(b.startAtISO));
}

/** Earliest slot across the bookable week, optionally only after a given day. */
export function findFirstSlot(query: Omit<SlotQuery, "dateKey">, afterDateKey?: string) {
  for (const dateKey of getBookableDates(query.now)) {
    if (afterDateKey && dateKey <= afterDateKey) continue;
    const slot = getSlots({ ...query, dateKey })[0];
    if (slot) return { dateKey, slot };
  }
  return null;
}

/** Re-checks a chosen slot against the schedule immediately before confirming. */
export function isSlotAvailable(slot: Slot, query: Omit<SlotQuery, "dateKey" | "barberChoice">) {
  if (!getBarber(slot.barberId)) return false;
  const dateKey = londonDateKey(new Date(slot.startAtISO));
  if (!getBookableDates(query.now).includes(dateKey)) return false;
  return getSlots({ ...query, dateKey, barberChoice: slot.barberId }).some(
    (candidate) => candidate.startAtISO === slot.startAtISO && candidate.occupiedUntilISO === slot.occupiedUntilISO,
  );
}
