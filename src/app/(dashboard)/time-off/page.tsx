import { format } from "date-fns";
import { requireUser, isManager } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { getBalances, listCompanyRequests, listMyRequests } from "@/server/services/leave-service";
import { LEAVE_TYPE_LABEL } from "@/config/leave";
import { LeaveBalances } from "@/components/leave/leave-balances";
import { NewRequestButton } from "@/components/leave/new-request-button";
import { RequestsTable, type RequestRow } from "@/components/leave/requests-table";
import { fullName } from "@/lib/employee/display";

const fmt = (d: Date) => format(d, "dd MMM yyyy");

export default async function TimeOffPage() {
  const user = await requireUser();
  const manager = isManager(user.role);
  const year = new Date().getFullYear();

  const me = user.employeeId ? await db.employee.findUnique({ where: { id: user.employeeId }, select: { firstName: true, lastName: true } }) : null;

  const [balances, myRequests, companyRequests] = await Promise.all([
    user.employeeId ? getBalances(user.employeeId, year) : Promise.resolve(null),
    user.employeeId ? listMyRequests(user.employeeId) : Promise.resolve([]),
    manager && user.companyId ? listCompanyRequests(user.companyId) : Promise.resolve([]),
  ]);

  const myRows: RequestRow[] = myRequests.map((r) => ({
    id: r.id,
    employeeName: null,
    leaveTypeLabel: LEAVE_TYPE_LABEL[r.leaveType],
    start: fmt(r.startDate),
    end: fmt(r.endDate),
    duration: r.durationDays.toNumber(),
    status: r.status,
    attachmentUrl: r.attachmentUrl,
  }));

  const companyRows: RequestRow[] = companyRequests.map((r) => ({
    id: r.id,
    employeeName: `${r.employee.firstName} ${r.employee.lastName}`,
    leaveTypeLabel: LEAVE_TYPE_LABEL[r.leaveType],
    start: fmt(r.startDate),
    end: fmt(r.endDate),
    duration: r.durationDays.toNumber(),
    status: r.status,
    attachmentUrl: r.attachmentUrl,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Time Off</h1>
        {me && <NewRequestButton employeeName={fullName(me)} />}
      </div>

      {balances && <LeaveBalances balances={balances} />}

      {manager && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium">All requests</h2>
          <RequestsTable rows={companyRows} showEmployee canReview />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-medium">My requests</h2>
        <RequestsTable rows={myRows} showEmployee={false} canReview={false} />
      </section>
    </div>
  );
}
