import { describe, expect, it } from "vitest";
import { barbers, getBarber } from "@/lib/data/barbers";
import { findEarlierGap, lunchRange, occupied, openingRange, PREVIEW_WEEKDAY, previewTotals, scenarioAppointments, toMinutes } from "@/lib/data/preview";

describe("owner preview fixtures", () => {
  it.each(Object.entries(scenarioAppointments))("%s: every appointment obeys the sample schedule", (_, entries) => {
    for (const barber of barbers) {
      expect(barber.shifts[PREVIEW_WEEKDAY]?.length).toBe(1);
      const lunch = lunchRange(barber.id);
      const taken = entries.filter((entry) => entry.barberId === barber.id).map(occupied).concat(lunch).sort((a, b) => a.start - b.start);
      taken.forEach((slot, index) => {
        expect(slot.start).toBeGreaterThanOrEqual(openingRange.start);
        expect(slot.end).toBeLessThanOrEqual(openingRange.end);
        if (index) expect(slot.start).toBeGreaterThanOrEqual(taken[index - 1]!.end);
      });
    }
    for (const entry of entries) expect(getBarber(entry.barberId)!.serviceIds).toContain(entry.serviceId);
  });

  it("derives totals from the day and drops canceled appointments", () => {
    const quiet = previewTotals(scenarioAppointments.quiet);
    expect(quiet).toMatchObject({ appointments: 6, utilisation: 20 });
    expect(previewTotals(scenarioAppointments.cancellation).appointments).toBe(previewTotals(scenarioAppointments.busy).appointments - 2);
  });

  it("finds an earlier gap only where the service fits", () => {
    const day = scenarioAppointments.cancellation;
    expect(findEarlierGap(day.find((entry) => entry.id === "malik-18:15")!, day)).toBe(toMinutes("14:00"));
    expect(findEarlierGap(day.find((entry) => entry.id === "malik-15:45")!, day)).toBeNull();
  });
});
