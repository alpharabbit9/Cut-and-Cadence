import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { parseBookingQuery } from "@/lib/booking/schema";

export const metadata: Metadata = { title: "Book your chair (demo)" };

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const params = await searchParams;
  const preset = parseBookingQuery(params);
  // A new link remounts the wizard with its own preset; `now` is shared so server and client agree on dates.
  return <BookingWizard key={`${preset.serviceId}-${preset.barberChoice}`} preset={preset} nowISO={new Date().toISOString()} />;
}
