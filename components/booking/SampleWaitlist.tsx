"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatLongDay } from "@/lib/format/time";

/** Collects no contact details. The choice stays in this component. */
export function SampleWaitlist({ dates, initialDate }: { dates: string[]; initialDate: string }) {
  const [dateKey, setDateKey] = useState(initialDate);
  const [range, setRange] = useState("any time");
  const [saved, setSaved] = useState("");

  return (
    <details className="summary-fold">
      <summary>
        <span className="font-bold">None of these suit? Try the sample waitlist</span>
        <ChevronDown aria-hidden="true" size={20} strokeWidth={2} className="ml-auto shrink-0" />
      </summary>
      <div className="grid gap-4 pb-5 sm:grid-cols-[1.4fr_1fr_auto] sm:items-end">
        <label className="block text-[15px] font-semibold">Day
          <select className="field" value={dateKey} onChange={(event) => { setDateKey(event.target.value); setSaved(""); }}>
            {dates.map((date) => <option key={date} value={date}>{formatLongDay(date)}</option>)}
          </select>
        </label>
        <label className="block text-[15px] font-semibold">Time of day
          <select className="field" value={range} onChange={(event) => { setRange(event.target.value); setSaved(""); }}>
            {["any time", "morning", "afternoon", "evening"].map((value) => <option key={value} value={value}>{value[0]!.toUpperCase() + value.slice(1)}</option>)}
          </select>
        </label>
        <Button variant="outline" onClick={() => setSaved(`${formatLongDay(dateKey)}, ${range}. Demo interest recorded locally; no notification sent.`)}>Add to waitlist</Button>
        <p role="status" className="font-semibold text-success empty:hidden sm:col-span-3">{saved}</p>
      </div>
    </details>
  );
}
