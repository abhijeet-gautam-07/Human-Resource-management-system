import { AttendanceStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { dayRange, dayKey } from "@/lib/date";

// Check-in / check-out. One attendance row per employee per day (unique
// constraint on [employeeId, date]). workHours is derived on check-out.

async function todaysAttendance(employeeId: string) {
  return db.attendance.findFirst({ where: { employeeId, date: dayRange() } });
}

export async function checkIn(employeeId: string) {
  const existing = await todaysAttendance(employeeId);
  if (existing?.checkIn) throw new AppError("You've already checked in today");

  const now = new Date();
  if (existing) {
    return db.attendance.update({
      where: { id: existing.id },
      data: { checkIn: now, status: AttendanceStatus.PRESENT },
    });
  }
  return db.attendance.create({
    data: { employeeId, date: dayKey(), checkIn: now, status: AttendanceStatus.PRESENT },
  });
}

export async function checkOut(employeeId: string) {
  const existing = await todaysAttendance(employeeId);
  if (!existing?.checkIn) throw new AppError("You need to check in first");
  if (existing.checkOut) throw new AppError("You've already checked out today");

  const now = new Date();
  const workHours = Math.round(((now.getTime() - existing.checkIn.getTime()) / 3_600_000) * 100) / 100;

  return db.attendance.update({
    where: { id: existing.id },
    data: { checkOut: now, workHours },
  });
}

/** Today's row for an employee (null if none yet). */
export function getTodaysAttendance(employeeId: string) {
  return todaysAttendance(employeeId);
}

// ---- List views -----------------------------------------------------------

/** An employee's attendance rows within a date range (personal view). */
export function listEmployeeAttendance(employeeId: string, start: Date, end: Date) {
  return db.attendance.findMany({
    where: { employeeId, date: { gte: start, lte: end } },
    orderBy: { date: "desc" },
  });
}

export type TeamAttendanceRow = {
  employeeId: string;
  name: string;
  checkIn: Date | null;
  checkOut: Date | null;
  workHours: number | null;
  extraHours: number;
};

/** All company employees with their attendance for a given day (admin view). */
export async function listCompanyAttendanceForDay(companyId: string, day: Date, query?: string): Promise<TeamAttendanceRow[]> {
  const q = query?.trim();
  const employees = await db.employee.findMany({
    where: {
      companyId,
      ...(q ? { OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }] } : {}),
    },
    include: { attendance: { where: { date: dayRange(day) }, take: 1 } },
    orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
  });

  return employees.map((e) => {
    const a = e.attendance[0] ?? null;
    return {
      employeeId: e.id,
      name: `${e.firstName} ${e.lastName}`,
      checkIn: a?.checkIn ?? null,
      checkOut: a?.checkOut ?? null,
      workHours: a?.workHours ? a.workHours.toNumber() : null,
      extraHours: a?.extraHours ? a.extraHours.toNumber() : 0,
    };
  });
}
