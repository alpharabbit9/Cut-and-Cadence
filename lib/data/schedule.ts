export type Interval = { start: string; end: string };

/** Shop opening hours in UK local time, keyed by weekday (0 = Sunday). */
export const shopHours: Record<number, Interval | null> = {
  0: null,
  1: { start: "10:00", end: "19:00" },
  2: { start: "10:00", end: "19:00" },
  3: { start: "10:00", end: "19:00" },
  4: { start: "10:00", end: "19:00" },
  5: { start: "10:00", end: "20:00" },
  6: { start: "09:00", end: "17:00" },
};

export const openingHours = [
  { days: "Monday to Thursday", hours: "10:00–19:00" },
  { days: "Friday", hours: "10:00–20:00" },
  { days: "Saturday", hours: "09:00–17:00" },
  { days: "Sunday", hours: "Closed" },
] as const;
