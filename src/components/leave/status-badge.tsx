import { LeaveStatus } from "@prisma/client";
import { LEAVE_STATUS_META } from "@/config/leave";
import { cn } from "@/lib/utils";

export function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  const meta = LEAVE_STATUS_META[status];
  return <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-medium", meta.className)}>{meta.label}</span>;
}
