import type { Interval } from "@/lib/booking/types";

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

/** Staggered 30-minute lunch breaks, UK local time. */
export const lunchBreaks: Record<string, Interval> = {
  malik: { start: "12:30", end: "13:00" },
  arjun: { start: "13:00", end: "13:30" },
  ellis: { start: "13:30", end: "14:00" },
};

const at = (...pairs: [string, string][]): Interval[] => pairs.map(([start, end]) => ({ start, end }));

/**
 * Invented busy periods that repeat weekly, keyed by barber then weekday.
 * Malik's Wednesday is deliberately full so the empty-day state is reachable.
 */
export const busyTemplate: Record<string, Record<number, Interval[]>> = {
  malik: {
    1: at(["10:00", "10:50"], ["11:30", "12:30"], ["14:00", "15:30"], ["17:00", "17:50"]),
    2: at(["10:30", "11:20"], ["13:00", "14:30"], ["16:00", "17:15"]),
    3: at(["10:00", "12:30"], ["13:00", "19:00"]),
    4: at(["10:00", "11:00"], ["13:30", "14:20"], ["15:30", "18:00"]),
    5: at(["11:00", "12:30"], ["13:00", "14:45"], ["16:30", "18:45"]),
  },
  arjun: {
    1: at(["10:45", "12:00"], ["15:00", "16:25"], ["17:30", "18:20"]),
    3: at(["10:00", "11:15"], ["14:00", "15:00"], ["16:15", "17:05"]),
    4: at(["11:00", "12:30"], ["14:30", "16:30"]),
    5: at(["10:00", "11:30"], ["13:30", "15:30"], ["17:00", "18:30"]),
    6: at(["09:00", "11:00"], ["11:45", "13:00"], ["14:15", "15:30"]),
  },
  ellis: {
    2: at(["10:00", "11:05"], ["12:15", "13:30"], ["15:00", "16:00"]),
    3: at(["11:30", "12:35"], ["14:00", "15:35"], ["17:30", "19:00"]),
    4: at(["10:00", "12:00"], ["14:45", "15:50"]),
    5: at(["10:45", "11:50"], ["14:00", "16:10"], ["18:00", "19:05"]),
    6: at(["10:15", "12:30"], ["14:00", "15:00"]),
  },
};
