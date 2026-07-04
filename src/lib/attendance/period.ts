import { addDays, addMonths, addWeeks, endOfDay, endOfMonth, endOfWeek, format, isValid, parseISO, startOfDay, startOfMonth, startOfWeek } from "date-fns";

// Period selection for the personal attendance view (Day / Week / Month).
// "Fixed working days" on the wireframe is interpreted as the whole month.
export type Range = "day" | "week" | "month";

export const RANGES: { key: Range; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
];

export type Period = { start: Date; end: Date; label: string; prev: Date; next: Date };

export function periodFor(range: Range, anchor: Date): Period {
  if (range === "day") {
    return { start: startOfDay(anchor), end: endOfDay(anchor), label: format(anchor, "dd MMM yyyy"), prev: addDays(anchor, -1), next: addDays(anchor, 1) };
  }
  if (range === "week") {
    const start = startOfWeek(anchor, { weekStartsOn: 1 });
    const end = endOfWeek(anchor, { weekStartsOn: 1 });
    return { start, end, label: `${format(start, "dd MMM")} – ${format(end, "dd MMM yyyy")}`, prev: addWeeks(anchor, -1), next: addWeeks(anchor, 1) };
  }
  const start = startOfMonth(anchor);
  const end = endOfMonth(anchor);
  return { start, end, label: format(anchor, "MMMM yyyy"), prev: addMonths(anchor, -1), next: addMonths(anchor, 1) };
}

export function parseRange(value: string | undefined): Range {
  return value === "day" || value === "week" || value === "month" ? value : "month";
}

/** Parse a `yyyy-MM-dd` param; falls back to today. */
export function parseDateParam(value: string | undefined): Date {
  if (!value) return new Date();
  const d = parseISO(value);
  return isValid(d) ? d : new Date();
}

export const dateParam = (d: Date) => format(d, "yyyy-MM-dd");
