import { getBarber } from "@/lib/data/barbers";
import { disclosure } from "@/lib/data/site";
import { getService } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";
import { dateKeyOf, formatLongDay, formatTime } from "@/lib/format/time";
import type { DemoBooking } from "./types";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A short reference that is plainly not a real booking number. */
export function createDemoReference(existing: string[] = []) {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    const id = `CC-DEMO-${Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("")}`;
    if (!existing.includes(id)) return id;
  }
}

/** Plain-text summary for the copy button. */
export function bookingSummaryText(booking: DemoBooking) {
  return [
    "CUT & CADENCE sample appointment",
    `Reference: ${booking.id}`,
    `Service: ${getService(booking.serviceId)?.name}`,
    `Barber: ${getBarber(booking.barberId)?.name}`,
    `When: ${formatLongDay(dateKeyOf(booking.startAtISO))}, ${formatTime(booking.startAtISO)} to ${formatTime(booking.finishAtISO)} (UK time)`,
    `Sample price: ${formatPence(booking.pricePence)}`,
    `Status: ${booking.status === "sample-confirmed" ? "Sample confirmed" : "Sample canceled"}`,
    booking.status === "sample-confirmed" ? disclosure.success : "Sample appointment canceled.",
  ].join("\n");
}
