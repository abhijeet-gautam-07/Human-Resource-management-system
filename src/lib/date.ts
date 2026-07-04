import { startOfDay, endOfDay } from "date-fns";

// Local-day boundaries. Attendance rows use @db.Date; we match by range to stay
// timezone-robust rather than comparing an exact midnight timestamp.
export function dayRange(date: Date = new Date()) {
  return { gte: startOfDay(date), lte: endOfDay(date) };
}

/** Midnight of the given day — used when writing an attendance `date`. */
export function dayKey(date: Date = new Date()): Date {
  return startOfDay(date);
}
