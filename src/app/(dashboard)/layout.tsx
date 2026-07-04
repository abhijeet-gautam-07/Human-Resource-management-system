import { LeaveStatus } from "@prisma/client";
import { requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { dayRange } from "@/lib/date";
import { presenceFor, type Presence } from "@/lib/attendance/status";
import { initials as toInitials } from "@/lib/employee/display";
import { TopNav } from "@/components/layout/top-nav";

// Authenticated app shell (top nav + avatar menu). Middleware gates these routes.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const employee = user.employeeId
    ? await db.employee.findUnique({
        where: { id: user.employeeId },
        include: {
          company: { select: { name: true, logoUrl: true } },
          attendance: { where: { date: dayRange() }, take: 1 },
        },
      })
    : null;

  let presence: Presence = "ABSENT";
  if (employee) {
    const onApprovedLeave =
      (await db.leaveRequest.count({
        where: { employeeId: employee.id, status: LeaveStatus.APPROVED, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
      })) > 0;
    presence = presenceFor({ onApprovedLeave, attendanceToday: employee.attendance[0] ?? null });
  }

  return (
    <div className="min-h-screen">
      <TopNav
        companyName={employee?.company.name ?? "HRMS"}
        companyLogoUrl={employee?.company.logoUrl ?? null}
        userInitials={employee ? toInitials(employee) : "?"}
        userProfilePictureUrl={employee?.profilePictureUrl ?? null}
        presence={presence}
      />
      <main className="mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
