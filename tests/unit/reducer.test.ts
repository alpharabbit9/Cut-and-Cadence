import { describe, expect, it } from "vitest";
import { getSlots } from "@/lib/booking/availability";
import { bookingSummaryText, createDemoReference } from "@/lib/booking/confirmation";
import { bookingReducer, createBookingState, type BookingAction, type BookingState } from "@/lib/booking/reducer";
import { parseBookingQuery } from "@/lib/booking/schema";
import { getService } from "@/lib/data/services";
import { formatPence, sampleDepositPence } from "@/lib/format/money";

const NOW = new Date("2027-01-01T12:00:00Z");
const TUE = "2027-01-05";
const slots = getSlots({ service: getService("cut")!, barberChoice: "malik", dateKey: TUE, now: NOW });
const run = (state: BookingState, ...actions: BookingAction[]) => actions.reduce(bookingReducer, state);
const review = () =>
  run(createBookingState({ serviceId: "cut", barberChoice: "malik" }), { type: "selectSlot", dateKey: TUE, slot: slots[0]! }, { type: "next" });
const confirmed = () => run(review(), { type: "acknowledge", value: true }, { type: "confirm", now: NOW, id: "CC-DEMO-AAAAA" });

describe("link presets", () => {
  it("accepts valid values and starts at the first open question", () => {
    expect(createBookingState(parseBookingQuery({ service: "cut", barber: "malik" }))).toMatchObject({ step: 3, draft: { serviceId: "cut", barberChoice: "malik" } });
    expect(createBookingState(parseBookingQuery({ service: "fade" })).step).toBe(2);
    expect(createBookingState(parseBookingQuery({ barber: "ellis" }))).toMatchObject({ step: 1, draft: { barberChoice: "ellis" } });
    expect(parseBookingQuery({}).notice).toBeUndefined();
  });
  it("drops unknown, repeated and mismatched values with a message", () => {
    for (const service of ["<script>", "", "toString", ["cut", "fade"]]) {
      expect(parseBookingQuery({ service })).toMatchObject({ serviceId: undefined, notice: expect.stringContaining("not recognised") });
    }
    expect(parseBookingQuery({ service: "fade", barber: "ellis" })).toMatchObject({ serviceId: "fade", barberChoice: undefined, notice: expect.stringContaining("Ellis does not offer Skin Fade") });
  });
});

describe("moving through the steps", () => {
  it("blocks each step until it is answered, and counts repeat attempts", () => {
    const first = run(createBookingState(), { type: "next" });
    expect(first).toMatchObject({ step: 1, error: { field: "service", attempt: 1 } });
    expect(run(first, { type: "next" }).error?.attempt).toBe(2);
    expect(run(createBookingState({ serviceId: "cut" }), { type: "next" }).error?.field).toBe("barber");
    expect(run(createBookingState({ serviceId: "cut", barberChoice: "any" }), { type: "next" }).error?.field).toBe("slot");
    expect(run(review(), { type: "confirm", now: NOW, id: "x" }).error?.field).toBe("acknowledge");
  });
  it("clears only what a change makes invalid", () => {
    const service = run(review(), { type: "goTo", step: 1 }, { type: "selectService", serviceId: "fade" });
    expect(service.draft).toMatchObject({ serviceId: "fade", barberChoice: "malik", dateKey: TUE, slot: undefined });
    const mismatch = run(review(), { type: "selectService", serviceId: "scissor" });
    expect(mismatch.draft.barberChoice).toBeUndefined();
    expect(mismatch.notice).toContain("Malik");
    expect(run(review(), { type: "selectBarber", barberChoice: "arjun" }).draft.slot).toBeUndefined();
    expect(run(review(), { type: "setDate", dateKey: "2027-01-07" }).draft.slot).toBeUndefined();
  });
  it("keeps compatible choices going back, and ignores forward jumps", () => {
    const back = run(review(), { type: "back" }, { type: "back" });
    expect(back).toMatchObject({ step: 2, draft: { slot: slots[0] } });
    expect(run(back, { type: "goTo", step: 4 }).step).toBe(2);
    expect(run(back, { type: "selectBarber", barberChoice: "malik" }).draft.slot).toEqual(slots[0]);
  });
});

describe("confirming", () => {
  it("creates one sample booking however often confirm is sent", () => {
    const twice = run(confirmed(), { type: "confirm", now: NOW, id: "CC-DEMO-BBBBB" });
    expect(twice.step).toBe("confirmation");
    expect(twice.bookings).toHaveLength(1);
    expect(twice.bookings[0]).toMatchObject({ id: "CC-DEMO-AAAAA", barberId: "malik", pricePence: 4500, status: "sample-confirmed" });
  });
  it("re-checks the time and sends the customer back if it has gone", () => {
    const late = run(review(), { type: "acknowledge", value: true }, { type: "confirm", now: new Date("2027-01-06T12:00:00Z"), id: "x" });
    expect(late).toMatchObject({ step: 3, bookings: [], error: { field: "slot" }, draft: { slot: undefined } });
  });
  it("moves a booking without duplicating it and releases the old time", () => {
    const moving = run(confirmed(), { type: "reschedule" });
    expect(moving).toMatchObject({ step: 3, reschedulingId: "CC-DEMO-AAAAA" });
    expect(run(moving, { type: "keepBooking" }).step).toBe("confirmation");
    const moved = run(moving, { type: "selectSlot", dateKey: TUE, slot: slots.at(-1)! }, { type: "next" }, { type: "acknowledge", value: true }, { type: "confirm", now: NOW, id: "ignored" });
    expect(moved.bookings).toHaveLength(1);
    expect(moved.bookings[0]).toMatchObject({ id: "CC-DEMO-AAAAA", startAtISO: slots.at(-1)!.startAtISO });
  });
  it("cancels once, and can book the same service and barber again", () => {
    const canceled = run(confirmed(), { type: "cancel" });
    expect(canceled.bookings[0]?.status).toBe("sample-canceled");
    expect(run(canceled, { type: "cancel" })).toBe(canceled);
    expect(run(canceled, { type: "reschedule" })).toBe(canceled);
    expect(run(canceled, { type: "bookAgain" })).toMatchObject({ step: 3, draft: { serviceId: "cut", barberChoice: "malik" } });
  });
});

describe("money and references", () => {
  it("formats pence and the sample deposit exactly", () => {
    expect([4500, 4550, 0].map(formatPence)).toEqual(["£45", "£45.50", "£0"]);
    expect([4500, 5500, 3333].map(sampleDepositPence)).toEqual([900, 1100, 667]);
  });
  it("labels references and summaries as samples", () => {
    expect(createDemoReference()).toMatch(/^CC-DEMO-[A-Z2-9]{5}$/);
    const text = bookingSummaryText(confirmed().bookings[0]!);
    expect(text).toContain("Nothing has been booked, paid or sent.");
    expect(text).toContain("Tuesday 5 January");
  });
});
