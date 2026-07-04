import { AttendanceStatus } from "@prisma/client";

// A person's presence for "today", used for the status dot on employee cards.
// PRESENT (green) · ON_LEAVE (orange) · ABSENT (red — not checked in / no leave).
export type Presence = "PRESENT" | "ON_LEAVE" | "ABSENT";

export function presenceFor(params: {
  onApprovedLeave: boolean;
  attendanceToday: { status: AttendanceStatus; checkIn: Date | null } | null;
}): Presence {
  const { onApprovedLeave, attendanceToday } = params;

  if (onApprovedLeave || attendanceToday?.status === AttendanceStatus.LEAVE) return "ON_LEAVE";
  // Checked in (present or half-day) counts as present.
  if (attendanceToday?.checkIn && attendanceToday.status !== AttendanceStatus.ABSENT) return "PRESENT";
  return "ABSENT";
}

export const PRESENCE_META: Record<Presence, { label: string; dotClass: string }> = {
  PRESENT: { label: "Present in office", dotClass: "bg-green-500" },
  ON_LEAVE: { label: "On leave", dotClass: "bg-orange-500" },
  ABSENT: { label: "Absent / not checked in", dotClass: "bg-red-500" },
};
