"use client";

import { RotateCcw } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Filters } from "@/components/ui/Filters";
import { barbers, getBarber } from "@/lib/data/barbers";
import {
  findEarlierGap, lunchRange, occupied, openingRange, previewTotals, scenarioAppointments, scenarios, toClock,
  type PreviewAppointment, type Scenario,
} from "@/lib/data/preview";
import { getService } from "@/lib/data/services";
import { formatPence } from "@/lib/format/money";

const hours = Array.from({ length: (openingRange.end - openingRange.start) / 60 + 1 }, (_, index) => openingRange.start + index * 60);
const place = (start: number, end: number) => ({ "--from": start - openingRange.start, "--mins": end - start }) as CSSProperties;
const statusText = { booked: "Booked", moved: "Moved", canceled: "Canceled" } as const;

export function DayBoard() {
  const [scenario, setScenario] = useState<Scenario>("busy");
  const [entries, setEntries] = useState<PreviewAppointment[]>(scenarioAppointments.busy);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chair, setChair] = useState(barbers[0]!.id);
  const [message, setMessage] = useState("");

  const load = (value: Scenario) => {
    setScenario(value);
    setEntries(scenarioAppointments[value]);
    setSelectedId(null);
    setMessage("");
  };
  const update = (id: string, change: Partial<PreviewAppointment>, text: string) => {
    setEntries((all) => all.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)));
    setMessage(text);
  };

  const totals = previewTotals(entries);
  const selected = entries.find((entry) => entry.id === selectedId);
  const gap = selected && selected.status !== "canceled" ? findEarlierGap(selected, entries) : null;
  const original = selected && scenarioAppointments[scenario].find((entry) => entry.id === selected.id);
  const name = selected && getService(selected.serviceId)!.name;

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Filters label="Sample day" options={scenarios} value={scenario} onChange={load} />
        <Button variant="quiet" icon={<RotateCcw aria-hidden="true" size={18} strokeWidth={2} className="btn__icon" />} onClick={() => load(scenario)}>Reset this day</Button>
      </div>
      <p className="mt-4 text-muted">{scenarios.find((entry) => entry.value === scenario)!.text}</p>

      <dl aria-label="Sample totals" className="mt-6 grid grid-cols-2 gap-x-6 border-y border-control py-5 md:grid-cols-4">
        {[
          ["Appointments", String(totals.appointments)],
          ["Chair time booked", `${totals.utilisation}%`],
          ["Open chair time", `${Math.floor(totals.openMinutes / 60)}h ${totals.openMinutes % 60}m`],
          ["Sample value", formatPence(totals.valuePence)],
        ].map(([term, value]) => (
          <div key={term} className="py-2">
            <dt className="text-[15px] text-muted">{term}</dt>
            <dd className="font-display text-[44px] font-bold leading-none tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <section aria-label="Sample Friday timeline" className="min-w-0">
          <div className="mb-4 md:hidden">
            <Filters label="Chair" options={barbers.map((barber) => ({ value: barber.id, label: barber.name }))} value={chair} onChange={setChair} />
          </div>
          <div className="board">
            <div aria-hidden="true" className="board__axis">
              {hours.map((hour) => <span key={hour} style={place(hour, hour)}>{toClock(hour)}</span>)}
            </div>
            {barbers.map((barber) => {
              const lunch = lunchRange(barber.id);
              return (
                <div key={barber.id} className={`board__column ${barber.id === chair ? "" : "max-md:hidden"}`}>
                  <h2 className="h3 mb-3">{barber.name}</h2>
                  <ul className="board__lane" aria-label={`${barber.name}'s sample appointments`}>
                    <li className="board__break" style={place(lunch.start, lunch.end)}>{toClock(lunch.start)} Break</li>
                    {entries.filter((entry) => entry.barberId === barber.id).sort((a, b) => a.start - b.start).map((entry) => {
                      const service = getService(entry.serviceId)!;
                      return (
                        <li key={entry.id} style={place(entry.start, occupied(entry).end)} className="board__slot">
                          <button type="button" className="board__entry" data-status={entry.status} aria-pressed={selectedId === entry.id} onClick={() => { setSelectedId(entry.id); setMessage(""); }}>
                            <span className="font-bold tabular-nums">{toClock(entry.start)}</span> {service.name}
                            {entry.status !== "booked" && <span className="font-bold">, {statusText[entry.status].toLowerCase()}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <aside aria-label="Selected appointment" className="board__panel">
          {selected ? (
            <>
              <h2 className="h3">{name}</h2>
              <p className="mt-1">{getBarber(selected.barberId)!.name}, {toClock(selected.start)} to {toClock(selected.start + getService(selected.serviceId)!.durationMins)}</p>
              <p className="text-muted">{statusText[selected.status]}. Sample client, no details held.</p>
              <div className="mt-5 flex flex-col gap-3">
                {selected.status === "canceled" ? (
                  <Button onClick={() => update(selected.id, { status: "booked", start: original!.start }, `${name} restored at ${toClock(original!.start)}.`)} disabled={entries.some((other) => other.id !== selected.id && other.barberId === selected.barberId && other.status !== "canceled" && occupied({ ...selected, start: original!.start }).end > other.start && occupied(other).end > original!.start)}>Restore appointment</Button>
                ) : (
                  <>
                    {gap !== null ? (
                      <Button onClick={() => update(selected.id, { status: "moved", start: gap }, `${name} moved to ${toClock(gap)}.`)}>Move to {toClock(gap)}</Button>
                    ) : (
                      <p className="text-[15px]">No earlier gap with {getBarber(selected.barberId)!.name} fits this service.</p>
                    )}
                    <Button variant="outline" onClick={() => update(selected.id, { status: "canceled" }, `${name} canceled. Its time is open again.`)}>Cancel appointment</Button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className="h3">Select an appointment</h2>
              <p className="mt-1 text-muted">You can cancel it, or move it into an earlier gap.</p>
            </>
          )}
          <p role="status" className="mt-4 font-semibold text-success empty:hidden">{message}</p>
        </aside>
      </div>
    </div>
  );
}
