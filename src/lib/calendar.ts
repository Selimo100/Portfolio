export const CATEGORIES = ["work", "school", "training"] as const;
export type Category = (typeof CATEGORIES)[number];

export const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const SWISS_TIME_ZONE = "Europe/Zurich";

export function dateFromKey(key: string): Date {
  return new Date(`${key}T00:00:00Z`);
}

export function swissToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SWISS_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

// Work with civil dates in UTC once the Swiss date is known, so DST leaves the week unchanged.
export function addDays(key: string, offset: number): string {
  const date = dateFromKey(key);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function monday(key: string): string {
  return addDays(key, -((dateFromKey(key).getUTCDay() + 6) % 7));
}
