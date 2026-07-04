import Link from "next/link";
import { Avatar } from "@/components/shared/avatar";
import { StatusDot } from "@/components/employees/status-dot";
import { fullName, initials } from "@/lib/employee/display";
import type { Presence } from "@/lib/attendance/status";

export type EmployeeCardData = {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string | null;
  departmentName: string | null;
  profilePictureUrl: string | null;
  presence: Presence;
};

// Clickable card → opens the employee profile in view-only mode.
export function EmployeeCard({ employee }: { employee: EmployeeCardData }) {
  return (
    <Link
      href={`/employees/${employee.id}`}
      className="relative flex items-center gap-3 rounded-xl border bg-background p-4 shadow-sm transition-colors hover:bg-muted/50"
    >
      <StatusDot presence={employee.presence} className="absolute right-3 top-3" />
      <Avatar src={employee.profilePictureUrl} initials={initials(employee)} className="size-12" />
      <div className="min-w-0">
        <p className="truncate font-medium">{fullName(employee)}</p>
        <p className="truncate text-sm text-muted-foreground">{employee.jobTitle ?? "—"}</p>
        {employee.departmentName && <p className="truncate text-xs text-muted-foreground">{employee.departmentName}</p>}
      </div>
    </Link>
  );
}
