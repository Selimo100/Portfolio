import type { Weekday } from "./calendar";

type Activity =
  | { kind: "work" | "school" | "bms" }
  | { kind: "coaching" | "training"; start: string; end: string };

/** The published weekly schedule, with training times in Swiss local time. */
export const WEEKLY_SCHEDULE: Record<Weekday, readonly Activity[]> = {
  monday: [
    { kind: "work" },
    { kind: "training", start: "18:30", end: "19:30" },
  ],
  tuesday: [
    { kind: "work" },
    { kind: "coaching", start: "17:45", end: "19:30" },
    { kind: "training", start: "19:30", end: "21:00" },
  ],
  wednesday: [{ kind: "work" }],
  thursday: [
    { kind: "bms" },
    { kind: "coaching", start: "17:45", end: "19:30" },
    { kind: "training", start: "19:30", end: "21:00" },
  ],
  friday: [{ kind: "school" }],
  saturday: [{ kind: "training", start: "09:00", end: "10:30" }],
  sunday: [],
};
