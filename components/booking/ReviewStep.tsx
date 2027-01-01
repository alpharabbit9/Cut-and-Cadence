import type { Step } from "@/lib/booking/reducer";
import { getBarber } from "@/lib/data/barbers";
import { disclosure } from "@/lib/data/site";
import { getService } from "@/lib/data/services";
import { formatPence, sampleDepositPence } from "@/lib/format/money";
import { dateKeyOf, formatLongDay, formatTime } from "@/lib/format/time";
import type { StepProps } from "./types";

export function ReviewStep({ draft, dispatch, error, describedBy }: StepProps) {
  const service = getService(draft.serviceId)!;
  const slot = draft.slot!;
  const rows: { term: string; value: string; note?: string; step: Step }[] = [
    { term: "Service", value: service.name, note: `${service.durationMins} min`, step: 1 },
    { term: "Barber", value: getBarber(slot.barberId)!.name, note: draft.barberChoice === "any" ? "First available" : undefined, step: 2 },
    { term: "Date and time", value: formatLongDay(dateKeyOf(slot.startAtISO)), note: `${formatTime(slot.startAtISO)} to ${formatTime(slot.finishAtISO)}, UK time`, step: 3 },
  ];

  return (
    <>
      <dl className="rounded-[12px] border border-line bg-surface px-5 sm:px-7">
        {rows.map(({ term, value, note, step }) => (
          <div key={term} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-4">
            <dt className="text-[15px] text-muted">{term}</dt>
            <dd className="col-start-1 font-display text-[26px] font-bold leading-tight">{value}{note && <span className="block font-sans text-base font-medium leading-snug">{note}</span>}</dd>
            <dd className="col-start-2 row-span-2 row-start-1 self-center">
              <button type="button" className="inline-action min-h-11 px-1" onClick={() => dispatch({ type: "goTo", step })}>Change<span className="sr-only"> {term.toLowerCase()}</span></button>
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 py-4">
          <dt className="font-bold">Sample price</dt>
          <dd className="font-display text-[40px] font-bold leading-none tabular-nums">{formatPence(service.pricePence)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-line py-3.5">
          <dt>Example 20% deposit <span className="block text-[15px] text-muted">Shown for illustration. Not charged.</span></dt>
          <dd className="tabular-nums">{formatPence(sampleDepositPence(service.pricePence))}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-line py-3.5">
          <dt className="font-bold">Due now</dt>
          <dd className="font-bold tabular-nums">{formatPence(0)}</dd>
        </div>
      </dl>
      <p className="mt-5 text-[15px] text-muted"><span className="font-bold text-ink">Sample cancellation:</span> you can move or cancel this demo appointment at any time. A real studio would set its own fair terms.</p>
      <div data-field="acknowledge" className="mt-5">
        {error}
        <label className="ack">
          <input type="checkbox" checked={draft.acknowledged} onChange={(event) => dispatch({ type: "acknowledge", value: event.target.checked })} aria-describedby={describedBy} aria-invalid={Boolean(error)} />
          <span>I understand this is a demo. {disclosure.booking.replace("This is a sample booking flow. ", "")}</span>
        </label>
      </div>
    </>
  );
}
