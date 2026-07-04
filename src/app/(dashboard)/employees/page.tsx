import Link from "next/link";
import { LeaveStatus } from "@prisma/client";
import { requireUser, isManager } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { dayRange } from "@/lib/date";
import { presenceFor } from "@/lib/attendance/status";
import { CheckInOut } from "@/components/attendance/check-in-out";
import { EmployeeCard, type EmployeeCardData } from "@/components/employees/employee-card";

// The post-login landing (wireframe): a grid of employee cards with live status
// dots, plus the signed-in employee's Check In / Check Out.
export default async function EmployeesPage() {
  const user = await requireUser();
  const companyId = user.companyId;

  const now = new Date();
  const [employees, leavesToday] = companyId
    ? await Promise.all([
        db.employee.findMany({
          where: { companyId },
          include: { department: { select: { name: true } }, attendance: { where: { date: dayRange() }, take: 1 } },
          orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
        }),
        db.leaveRequest.findMany({
          where: { status: LeaveStatus.APPROVED, startDate: { lte: now }, endDate: { gte: now }, employee: { companyId } },
          select: { employeeId: true },
        }),
      ])
    : [[], []];

  const onLeave = new Set(leavesToday.map((l) => l.employeeId));

  const cards: EmployeeCardData[] = employees.map((e) => ({
    id: e.id,
    firstName: e.firstName,
    lastName: e.lastName,
    jobTitle: e.jobTitle,
    departmentName: e.department?.name ?? null,
    profilePictureUrl: e.profilePictureUrl,
    presence: presenceFor({ onApprovedLeave: onLeave.has(e.id), attendanceToday: e.attendance[0] ?? null }),
  }));

  const mine = employees.find((e) => e.id === user.employeeId)?.attendance[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Employees</h1>
        {isManager(user.role) && (
          <Link href="/admin/employees/new" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90">
            Add employee
          </Link>
        )}
      </div>

      {user.employeeId && <CheckInOut today={{ checkIn: mine?.checkIn?.toISOString() ?? null, checkOut: mine?.checkOut?.toISOString() ?? null }} />}

      {cards.length === 0 ? (
        <p className="text-sm text-muted-foreground">No employees yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <EmployeeCard key={c.id} employee={c} />
          ))}
        </div>
      )}

      <div className="pt-2">
        <Link href="/settings" className="text-sm text-muted-foreground hover:underline">
          Settings
        </Link>
      </div>
    </div>
  );
}
