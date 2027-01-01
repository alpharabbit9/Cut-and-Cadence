import { describe, expect, it } from "vitest";
import { findFirstSlot, getBookableDates, getFixtureBlocks, getSlots, isSlotAvailable, overlaps } from "@/lib/booking/availability";
import type { DemoBooking } from "@/lib/booking/types";
import { barbers } from "@/lib/data/barbers";
import { getService, services } from "@/lib/data/services";
import { formatTime, londonDateKey, londonInstant } from "@/lib/format/time";

const NOW = new Date("2027-01-01T12:00:00Z"); // Friday, GMT
const cut = getService("cut")!;
const times = (slots: { startAtISO: string }[]) => slots.map((slot) => formatTime(slot.startAtISO));
const MON = "2027-01-04", TUE = "2027-01-05", WED = "2027-01-06", FRI = "2027-01-08", SAT = "2027-01-09", SUN = "2027-01-10";

describe("bookable dates", () => {
  it("offers the next seven open days from tomorrow, skipping Sundays", () => {
    expect(getBookableDates(NOW)).toEqual(["2027-01-02", MON, TUE, WED, "2027-01-07", FRI, SAT]);
  });
  it("uses the UK date even when UTC or the browser is on another day", () => {
    // 23:30 UTC on 30 June is already 1 July in the UK.
    expect(getBookableDates(new Date("2027-06-30T23:30:00Z"))[0]).toBe("2027-07-02");
  });
});

describe("slots", () => {
  it("returns nothing for closed days, days off and malformed input", () => {
    const query = { service: cut, barberChoice: "any", now: NOW };
    expect(getSlots({ ...query, dateKey: SUN })).toEqual([]);
    expect(getSlots({ ...query, barberChoice: "malik", dateKey: SAT })).toEqual([]);
    expect(getSlots({ ...query, barberChoice: "ellis", dateKey: MON })).toEqual([]);
    for (const dateKey of ["", "nope", "2027-02-30", "2027-13-01"]) expect(getSlots({ ...query, dateKey })).toEqual([]);
    expect(getSlots({ ...query, now: new Date("invalid"), dateKey: MON })).toEqual([]);
  });

  it("returns an empty list when a barber is fully booked", () => {
    for (const service of services.filter((entry) => entry.eligibleBarberIds.includes("malik"))) {
      expect(getSlots({ service, barberChoice: "malik", dateKey: WED, now: NOW })).toEqual([]);
    }
  });

  it("never offers a barber who does not do the service", () => {
    expect(getSlots({ service: getService("fade")!, barberChoice: "ellis", dateKey: TUE, now: NOW })).toEqual([]);
    for (const slot of getSlots({ service: getService("scissor")!, barberChoice: "any", dateKey: WED, now: NOW })) expect(slot.barberId).not.toBe("malik");
  });

  it("allows back-to-back starts and fits the clean-down buffer exactly", () => {
    // Malik on Monday: busy until 10:50 and from 11:30, lunch to 13:00, busy from 14:00.
    const slots = times(getSlots({ service: cut, barberChoice: "malik", dateKey: MON, now: NOW }));
    expect(slots).not.toContain("10:45");
    expect(slots).toContain("13:00"); // starts the minute lunch ends
    expect(slots).not.toContain("13:15"); // 45 + 5 minutes would reach 14:05
    expect(slots).toContain("18:00"); // ends 18:50 with buffer
    expect(slots).not.toContain("18:15"); // buffer would end 19:05, after closing
    const refresh = getSlots({ service: getService("refresh")!, barberChoice: "malik", dateKey: MON, now: NOW });
    expect(times(refresh)).not.toContain("11:00"); // 35 minutes would reach 11:35
  });

  it("holds every rule for every service, barber and day", () => {
    const dates = [...getBookableDates(NOW), ...getBookableDates(new Date("2027-03-26T12:00:00Z")), ...getBookableDates(new Date("2027-10-28T12:00:00Z"))];
    let checked = 0;
    for (const service of services) for (const barber of barbers) for (const dateKey of dates) {
      const blocks = getFixtureBlocks(barber.id, dateKey);
      for (const slot of getSlots({ service, barberChoice: barber.id, dateKey, now: NOW })) {
        const range = { start: Date.parse(slot.startAtISO), end: Date.parse(slot.occupiedUntilISO) };
        expect(service.eligibleBarberIds).toContain(slot.barberId);
        expect(range.end - range.start).toBe((service.durationMins + service.bufferMins) * 60_000);
        expect(range.start % (15 * 60_000)).toBe(0);
        for (const block of blocks) {
          expect(overlaps(range, { start: Date.parse(block.startAtISO), end: Date.parse(block.endAtISO) })).toBe(false);
        }
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(500);
  });

  it("drops times that have already passed", () => {
    const now = londonInstant(MON, "13:00");
    const slots = getSlots({ service: cut, barberChoice: "any", dateKey: MON, now });
    expect(slots.length).toBeGreaterThan(0);
    for (const slot of slots) expect(Date.parse(slot.startAtISO)).toBeGreaterThan(now.getTime());
  });
});

describe("any available barber", () => {
  it("gives one slot per time, in order, assigned by barber id", () => {
    const slots = getSlots({ service: cut, barberChoice: "any", dateKey: FRI, now: NOW });
    const starts = slots.map((slot) => slot.startAtISO);
    expect(new Set(starts).size).toBe(starts.length);
    expect([...starts].sort()).toEqual(starts);
    for (const slot of slots) {
      const free = ["arjun", "ellis", "malik"].filter((id) => getSlots({ service: cut, barberChoice: id, dateKey: FRI, now: NOW }).some((s) => s.startAtISO === slot.startAtISO));
      expect(slot.barberId).toBe(free[0]);
    }
  });
  it("finds the earliest slot and the next one after a full day", () => {
    expect(findFirstSlot({ service: cut, barberChoice: "any", now: NOW })?.dateKey).toBe("2027-01-02");
    expect(findFirstSlot({ service: cut, barberChoice: "malik", now: NOW }, WED)?.dateKey).toBe("2027-01-07");
  });
});

describe("daylight saving", () => {
  it("keeps 10:00 UK opening either side of both clock changes", () => {
    expect(londonInstant("2027-03-26", "10:00").toISOString()).toBe("2027-03-26T10:00:00.000Z");
    expect(londonInstant("2027-03-29", "10:00").toISOString()).toBe("2027-03-29T09:00:00.000Z");
    expect(londonInstant("2027-10-30", "09:00").toISOString()).toBe("2027-10-30T08:00:00.000Z");
    expect(londonInstant("2027-11-01", "10:00").toISOString()).toBe("2027-11-01T10:00:00.000Z");
    expect(londonDateKey(new Date("2027-03-28T23:30:00Z"))).toBe("2027-03-29");
  });
  it("offers the same wall-clock times in GMT and BST", () => {
    const winter = times(getSlots({ service: cut, barberChoice: "malik", dateKey: MON, now: NOW }));
    const summer = times(getSlots({ service: cut, barberChoice: "malik", dateKey: "2027-03-29", now: NOW }));
    expect(summer).toEqual(winter);
  });
});

describe("existing demo bookings", () => {
  const slot = getSlots({ service: cut, barberChoice: "malik", dateKey: TUE, now: NOW })[0]!;
  const booking: DemoBooking = { ...slot, id: "CC-DEMO-TEST1", serviceId: "cut", pricePence: 4500, status: "sample-confirmed", createdAtISO: NOW.toISOString() };
  it("blocks the time, except for the booking being moved or once canceled", () => {
    expect(isSlotAvailable(slot, { service: cut, now: NOW })).toBe(true);
    expect(isSlotAvailable(slot, { service: cut, now: NOW, bookings: [booking] })).toBe(false);
    expect(isSlotAvailable(slot, { service: cut, now: NOW, bookings: [booking], ignoreBookingId: booking.id })).toBe(true);
    expect(isSlotAvailable(slot, { service: cut, now: NOW, bookings: [{ ...booking, status: "sample-canceled" }] })).toBe(true);
  });
  it("rejects a tampered slot", () => {
    expect(isSlotAvailable({ ...slot, barberId: "nobody" }, { service: cut, now: NOW })).toBe(false);
    expect(isSlotAvailable({ ...slot, startAtISO: londonInstant(TUE, "08:00").toISOString() }, { service: cut, now: NOW })).toBe(false);
  });
});
