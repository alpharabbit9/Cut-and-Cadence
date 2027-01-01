import type { Interval } from "@/lib/booking/types";
import { barbers } from "./barbers";
import { lunchBreaks, shopHours } from "./schedule";
import { getService } from "./services";

/** The owner preview shows one invented Friday, when all three chairs work. */
export const PREVIEW_WEEKDAY = 5;

export type PreviewStatus = "booked" | "moved" | "canceled";
export type PreviewAppointment = { id: string; barberId: string; serviceId: string; start: number; status: PreviewStatus };
export type Scenario = "busy" | "quiet" | "cancellation";

export const scenarios: { value: Scenario; label: string; text: string }[] = [
  { value: "busy", label: "Busy day", text: "Almost every chair is taken. Short gaps are hard to fill." },
  { value: "quiet", label: "Quiet day", text: "Plenty of open time, easy to see at a glance." },
  { value: "cancellation", label: "Two cancellations", text: "Two afternoon appointments have dropped out. Select a later one and move it into the gap." },
];

export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const toClock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const day = (barberId: string, entries: [time: string, serviceId: string][]): PreviewAppointment[] =>
  entries.map(([time, serviceId]) => ({ id: `${barberId}-${time}`, barberId, serviceId, start: toMinutes(time), status: "booked" }));

const busy = [
  ...day("malik", [["10:00", "fade"], ["11:00", "package"], ["13:00", "fade"], ["14:00", "cut"], ["15:00", "beard"], ["15:45", "package"], ["17:15", "fade"], ["18:15", "cut"], ["19:15", "refresh"]]),
  ...day("arjun", [["10:00", "package"], ["11:30", "cut"], ["13:30", "fade"], ["14:30", "scissor"], ["15:45", "fade"], ["16:45", "beard"], ["17:30", "package"], ["19:00", "cut"]]),
  ...day("ellis", [["10:15", "scissor"], ["11:30", "cut"], ["12:30", "refresh"], ["14:00", "scissor"], ["15:15", "beard"], ["16:00", "scissor"], ["17:15", "cut"], ["18:15", "scissor"]]),
];
const quiet = [
  ...day("malik", [["11:00", "cut"], ["16:00", "fade"]]),
  ...day("arjun", [["10:30", "package"], ["17:30", "fade"]]),
  ...day("ellis", [["12:00", "scissor"], ["15:00", "beard"]]),
];
const droppedOut = ["malik-14:00", "arjun-14:30"];

export const scenarioAppointments: Record<Scenario, PreviewAppointment[]> = {
  busy,
  quiet,
  cancellation: busy.map((entry) => (droppedOut.includes(entry.id) ? { ...entry, status: "canceled" } : entry)),
};

const range = ({ start, end }: Interval) => ({ start: toMinutes(start), end: toMinutes(end) });
export const openingRange = range(shopHours[PREVIEW_WEEKDAY]!);
export const lunchRange = (barberId: string) => range(lunchBreaks[barberId]!);

/** Chair time an appointment takes up, clean-down included. */
export function occupied({ serviceId, start }: Pick<PreviewAppointment, "serviceId" | "start">) {
  const service = getService(serviceId)!;
  return { start, end: start + service.durationMins + service.bufferMins };
}

/** Earliest gap with the same barber that fits and comes before the current time. */
export function findEarlierGap(target: PreviewAppointment, all: PreviewAppointment[]) {
  const taken = [
    lunchRange(target.barberId),
    ...all.filter((entry) => entry.barberId === target.barberId && entry.id !== target.id && entry.status !== "canceled").map(occupied),
  ];
  for (let start = openingRange.start; start < target.start; start += 15) {
    const slot = occupied({ ...target, start });
    if (!taken.some((other) => slot.start < other.end && other.start < slot.end)) return start;
  }
  return null;
}

/** Figures worked out from the sample day, never stored as claims. */
export function previewTotals(all: PreviewAppointment[]) {
  const live = all.filter((entry) => entry.status !== "canceled");
  const available = barbers.reduce((total, barber) => {
    const lunch = lunchRange(barber.id);
    return total + (openingRange.end - openingRange.start) - (lunch.end - lunch.start);
  }, 0);
  const booked = live.reduce((total, entry) => total + occupied(entry).end - entry.start, 0);
  return {
    appointments: live.length,
    openMinutes: available - booked,
    utilisation: Math.round((booked / available) * 100),
    valuePence: live.reduce((total, entry) => total + getService(entry.serviceId)!.pricePence, 0),
  };
}
