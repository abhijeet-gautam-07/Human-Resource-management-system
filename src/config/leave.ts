import { LeaveStatus, LeaveType } from "@prisma/client";

// Default annual allocations (the "24 Days / 07 Days Available" on the wireframe).
// UNPAID has no allocation cap.
export const LEAVE_ALLOCATIONS: Record<"PAID" | "SICK", number> = {
  PAID: 24,
  SICK: 7,
};

export const LEAVE_TYPE_LABEL: Record<LeaveType, string> = {
  PAID: "Paid Time Off",
  SICK: "Sick Leave",
  UNPAID: "Unpaid Leave",
};

export const LEAVE_STATUS_META: Record<LeaveStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-amber-100 text-amber-800" },
  APPROVED: { label: "Approved", className: "bg-green-100 text-green-800" },
  REJECTED: { label: "Rejected", className: "bg-red-100 text-red-800" },
};
