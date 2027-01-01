import { CalendarClock, Copy, Printer, RotateCcw, X } from "lucide-react";
import { useRef, useState, type Dispatch, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { bookingSummaryText } from "@/lib/booking/confirmation";
import type { BookingAction } from "@/lib/booking/reducer";
import type { DemoBooking } from "@/lib/booking/types";
import { getBarber } from "@/lib/data/barbers";
import { disclosure } from "@/lib/data/site";
import { getService } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";
import { dateKeyOf, formatLongDay, formatTime } from "@/lib/format/time";

type Props = { booking: DemoBooking; moved: boolean; headingRef: RefObject<HTMLHeadingElement | null>; dispatch: Dispatch<BookingAction> };

export function Confirmation({ booking, moved, headingRef, dispatch }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const canceled = booking.status === "sample-canceled";
  const message = canceled ? "Sample appointment canceled." : moved ? "Sample appointment moved. Nothing has been booked, paid or sent." : disclosure.success;
  const rows = [
    ["Service", getService(booking.serviceId)!.name],
    ["Barber", getBarber(booking.barberId)!.name],
    ["Date", formatLongDay(dateKeyOf(booking.startAtISO))],
    ["Time", `${formatTime(booking.startAtISO)} to ${formatTime(booking.finishAtISO)}, UK time`],
    ["Sample price", formatPence(booking.pricePence)],
    ["Status", canceled ? "Sample canceled" : "Sample confirmed"],
  ] as const;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bookingSummaryText(booking));
      setCopyStatus("Summary copied.");
    } catch {
      setCopyStatus("Your browser blocked copying. Use Print instead.");
    }
  };

  return (
    <section aria-labelledby="confirmation-title" className="step-in mt-8 grid items-start gap-10 border-t border-line pt-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:pt-12 print:mt-0 print:block print:border-0">
      <div>
        <span aria-hidden="true" className={`grid size-16 place-items-center rounded-full border-2 print:hidden ${canceled ? "border-error text-error" : "border-success text-success"}`}>
          {canceled ? <X size={30} strokeWidth={2.25} /> : (
            <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17l6 6L25 10" pathLength="1" className="check-draw" /></svg>
          )}
        </span>
        <h2 id="confirmation-title" ref={headingRef} tabIndex={-1} className="h2 mt-5 scroll-mt-24 !text-[clamp(38px,4.4vw,64px)] outline-none">{canceled ? "Canceled." : moved ? "New time set." : "See you in the demo."}</h2>
        <p role="status" className="lead mt-4 max-w-[42ch]">{message}</p>
        <div className="mt-8 flex flex-wrap gap-3 print:hidden">
          {canceled ? (
            <>
              <Button icon={<RotateCcw aria-hidden="true" size={18} strokeWidth={2} className="btn__icon" />} onClick={() => dispatch({ type: "bookAgain" })}>Book this again</Button>
              <Button variant="outline" onClick={() => dispatch({ type: "restart" })}>Start a new booking</Button>
            </>
          ) : (
            <>
              <Button icon={<CalendarClock aria-hidden="true" size={18} strokeWidth={2} className="btn__icon" />} onClick={() => dispatch({ type: "reschedule" })}>Change the time</Button>
              <Button variant="outline" onClick={() => dialog.current?.showModal()}>Cancel appointment</Button>
              <Button variant="quiet" onClick={() => dispatch({ type: "bookAgain" })}>Book this again</Button>
              <Button variant="quiet" onClick={() => dispatch({ type: "restart" })}>Start a new booking</Button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-[12px] border border-line bg-surface p-5 sm:p-8">
        <p className="text-[15px] text-muted">Demo reference</p>
        <p className="font-display text-[34px] font-bold leading-tight tracking-wide">{booking.id}</p>
        <dl className="mt-4">
          {rows.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4 border-t border-line py-3">
              <dt className="text-muted">{term}</dt>
              <dd className={`text-right font-bold tabular-nums ${term === "Status" ? (canceled ? "text-error" : "text-success") : ""}`}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
          <Button variant="outline" icon={<Copy aria-hidden="true" size={18} strokeWidth={2} />} onClick={copy}>Copy summary</Button>
          <Button variant="outline" icon={<Printer aria-hidden="true" size={18} strokeWidth={2} />} onClick={() => window.print()}>Print</Button>
          <p role="status" className="text-[15px] font-semibold">{copyStatus}</p>
        </div>
        <p className="mt-5 text-[15px] text-muted">This lives in this page only. Refreshing clears it.</p>
      </div>

      <dialog ref={dialog} className="confirm-dialog" aria-labelledby="cancel-title">
        <h3 id="cancel-title" className="h3">Cancel this sample appointment?</h3>
        <p className="mt-2 text-muted">The sample time will open up again in the demo calendar.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => { dialog.current?.close(); dispatch({ type: "cancel" }); headingRef.current?.focus(); }}>Yes, cancel it</Button>
          <Button variant="outline" onClick={() => dialog.current?.close()}>Keep it</Button>
        </div>
      </dialog>
    </section>
  );
}
