import { format } from "date-fns";
import { requireUser, isManager } from "@/lib/auth/guards";
import { listCompanyAttendanceForDay, listEmployeeAttendance } from "@/server/services/attendance-service";
import { dateParam, parseDateParam, parseRange, periodFor } from "@/lib/attendance/period";
import { PeriodNav } from "@/components/attendance/period-nav";
import { DayNav } from "@/components/attendance/day-nav";
import { AttendanceTable, type AttendanceRow } from "@/components/attendance/attendance-table";
import { TeamAttendanceTable, type TeamRowView } from "@/components/attendance/team-attendance-table";

const time = (d: Date | null) => (d ? format(d, "p") : null);

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function AttendancePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const manager = isManager(user.role);

  // Personal view (everyone).
  const range = parseRange(str(sp.p_range));
  const anchor = parseDateParam(str(sp.p_date));
  const period = periodFor(range, anchor);

  const myAttendance = user.employeeId ? await listEmployeeAttendance(user.employeeId, period.start, period.end) : [];
  const myRows: AttendanceRow[] = myAttendance.map((a) => ({
    id: a.id,
    date: format(a.date, "EEE, dd MMM yyyy"),
    checkIn: time(a.checkIn),
    checkOut: time(a.checkOut),
    workHours: a.workHours ? a.workHours.toNumber() : null,
    extraHours: a.extraHours.toNumber(),
  }));

  // Team view (managers).
  let teamRows: TeamRowView[] = [];
  let teamDate = new Date();
  let query = "";
  if (manager && user.companyId) {
    teamDate = parseDateParam(str(sp.t_date));
    query = str(sp.q) ?? "";
    const rows = await listCompanyAttendanceForDay(user.companyId, teamDate, query);
    teamRows = rows.map((r) => ({ employeeId: r.employeeId, name: r.name, checkIn: time(r.checkIn), checkOut: time(r.checkOut), workHours: r.workHours, extraHours: r.extraHours }));
  }

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Attendance</h1>

      {manager && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium">All employees · {format(teamDate, "dd MMM yyyy")}</h2>
          <DayNav label={format(teamDate, "dd MMM yyyy")} prev={dateParam(periodFor("day", teamDate).prev)} next={dateParam(periodFor("day", teamDate).next)} query={query} />
          <TeamAttendanceTable rows={teamRows} />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-medium">My attendance</h2>
        <PeriodNav range={range} label={period.label} prev={dateParam(period.prev)} next={dateParam(period.next)} />
        <AttendanceTable rows={myRows} />
      </section>
    </div>
  );
}
