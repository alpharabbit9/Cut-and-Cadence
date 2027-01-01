import { TZDate } from "@date-fns/tz";

export const SHOP_TIME_ZONE = "Europe/London";

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True for a real calendar date written as YYYY-MM-DD. */
export function isDateKey(value: string) {
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const dayOffsets = new Map<string, number>();

/** The UTC instant of a UK wall-clock time, with daylight saving applied. */
export function londonInstant(dateKey: string, time: string) {
  const [year = 0, month = 1, day = 1] = dateKey.split("-").map(Number);
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  // Clocks change at 01:00 or 02:00, so one offset covers the rest of the day.
  // TZDate is costly and the calendar asks for hundreds of instants at once.
  if (hours < 3) return new Date(new TZDate(year, month - 1, day, hours, minutes, SHOP_TIME_ZONE).getTime());
  let offset = dayOffsets.get(dateKey);
  if (offset === undefined) {
    offset = new TZDate(year, month - 1, day, 12, 0, SHOP_TIME_ZONE).getTime() - Date.UTC(year, month - 1, day, 12);
    dayOffsets.set(dateKey, offset);
  }
  return new Date(Date.UTC(year, month - 1, day, hours, minutes) + offset);
}

/** Today's calendar date in the UK, wherever the browser is. */
export function londonDateKey(instant: Date) {
  const local = new TZDate(instant.getTime(), SHOP_TIME_ZONE);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}`;
}

/** Weekday of a calendar date, 0 = Sunday. */
export const weekdayOf = (dateKey: string) => new Date(`${dateKey}T12:00:00Z`).getUTCDay();

export function addDaysToKey(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const format = (options: Intl.DateTimeFormatOptions, timeZone = SHOP_TIME_ZONE) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone });
const timeFormat = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const longDay = format({ weekday: "long", day: "numeric", month: "long" }, "UTC");
const shortDay = format({ weekday: "short", day: "numeric", month: "short" }, "UTC");
const weekdayShort = format({ weekday: "short" }, "UTC");
const monthShort = format({ month: "short" }, "UTC");

const noon = (dateKey: string) => new Date(`${dateKey}T12:00:00Z`);

export const formatTime = (iso: string) => timeFormat.format(new Date(iso));
export const formatLongDay = (dateKey: string) => longDay.format(noon(dateKey)).replace(",", "");
export const formatShortDay = (dateKey: string) => shortDay.format(noon(dateKey)).replace(",", "");
export const dayParts = (dateKey: string) => ({
  weekday: weekdayShort.format(noon(dateKey)),
  day: String(Number(dateKey.slice(8))),
  month: monthShort.format(noon(dateKey)),
});
export const dateKeyOf = (iso: string) => londonDateKey(new Date(iso));
