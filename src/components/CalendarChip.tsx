import type { Category } from "@/lib/calendar";

export function CalendarChip({ category, label }: { category: Category; label: string }) {
  return <span className={`calendar-chip cal-${category}`}>{label}</span>;
}
