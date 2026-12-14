export const CATEGORIES = ["work", "school", "training", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export type CalendarEvent = {
  id: string;
  name: string;
  date: string;
  start: string;
  end: string;
  category: Category;
  recurring: boolean;
};

export const STORAGE_KEY = "selina-preview-week-events-v1";
export const MIN_DATE = "2000-01-01";
export const MAX_DATE = "2099-12-31";
const SWISS_TIME_ZONE = "Europe/Zurich";
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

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

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && CATEGORIES.some((category) => category === value);
}

export function isEventDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < MIN_DATE || date > MAX_DATE) return false;
  const parsed = dateFromKey(date);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

export function validTimes(start: string, end: string): boolean {
  return TIME_PATTERN.test(start) && TIME_PATTERN.test(end) && start < end;
}

export function readEvents(raw: string | null): CalendarEvent[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const events = new Map<string, CalendarEvent>();
    for (const event of parsed) {
      if (!event || typeof event.id !== "string" || !event.id ||
        typeof event.name !== "string" || !event.name.trim() || event.name.length > 100 ||
        typeof event.date !== "string" || !isEventDate(event.date) ||
        typeof event.start !== "string" || typeof event.end !== "string" || !validTimes(event.start, event.end) ||
        !isCategory(event.category) || typeof event.recurring !== "boolean") continue;
      events.set(event.id, {
        id: event.id, name: event.name.trim(), date: event.date, start: event.start,
        end: event.end, category: event.category, recurring: event.recurring,
      });
    }
    return events.size || !parsed.length ? [...events.values()] : null;
  } catch {
    return null;
  }
}

export function occursOn(event: CalendarEvent, day: string): boolean {
  return day === event.date || (event.recurring && day > event.date &&
    dateFromKey(day).getUTCDay() === dateFromKey(event.date).getUTCDay());
}
