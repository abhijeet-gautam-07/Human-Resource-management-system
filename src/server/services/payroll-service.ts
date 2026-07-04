import { differenceInCalendarDays, eachDayOfInterval, endOfMonth, getDay, startOfMonth } from "date-fns";
import { AttendanceStatus, LeaveStatus, LeaveType, PayrollStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError, NotFoundError } from "@/lib/errors";
import { computePayroll } from "@/lib/payroll/compute";

const num = (d: Prisma.Decimal) => d.toNumber();

function isWorkingDay(date: Date, workingDaysPerWeek: number): boolean {
  const dow = getDay(date); // 0 Sun .. 6 Sat
  if (workingDaysPerWeek >= 7) return true;
  if (workingDaysPerWeek === 6) return dow !== 0; // Mon–Sat
  return dow >= 1 && dow <= 5; // Mon–Fri
}

function workingDaysInInterval(start: Date, end: Date, workingDaysPerWeek: number): number {
  return eachDayOfInterval({ start, end }).filter((d) => isWorkingDay(d, workingDaysPerWeek)).length;
}

function payableFromAttendance(rows: { status: AttendanceStatus }[]): number {
  return rows.reduce((sum, a) => sum + (a.status === AttendanceStatus.PRESENT ? 1 : a.status === AttendanceStatus.HALF_DAY ? 0.5 : 0), 0);
}

function payableFromLeaves(leaves: { startDate: Date; endDate: Date }[], periodStart: Date, periodEnd: Date): number {
  return leaves.reduce((sum, l) => {
    const from = l.startDate > periodStart ? l.startDate : periodStart;
    const to = l.endDate < periodEnd ? l.endDate : periodEnd;
    const days = differenceInCalendarDays(to, from) + 1;
    return sum + Math.max(0, days);
  }, 0);
}

/**
 * Generate/refresh DRAFT payslips for all employees (with a salary structure) for
 * the month of `monthDate`. Payslips already PROCESSED/PAID are left untouched.
 */
export async function generatePayrollForPeriod(companyId: string, monthDate: Date, processedByUserId: string) {
  const periodStart = startOfMonth(monthDate);
  const periodEnd = endOfMonth(monthDate);

  const employees = await db.employee.findMany({
    where: { companyId, salaryStructure: { isNot: null } },
    include: {
      salaryStructure: { include: { components: true } },
      attendance: { where: { date: { gte: periodStart, lte: periodEnd } }, select: { status: true } },
      leaveRequests: {
        where: { status: LeaveStatus.APPROVED, leaveType: { in: [LeaveType.PAID, LeaveType.SICK] }, startDate: { lte: periodEnd }, endDate: { gte: periodStart } },
        select: { startDate: true, endDate: true },
      },
      payrolls: { where: { periodStart }, select: { id: true, status: true } },
    },
  });

  let generated = 0;
  for (const e of employees) {
    const s = e.salaryStructure!;
    const existing = e.payrolls[0];
    if (existing && existing.status !== PayrollStatus.DRAFT) continue; // don't touch processed/paid

    const totalWorkingDays = workingDaysInInterval(periodStart, periodEnd, s.workingDaysPerWeek);
    const payableDays = Math.min(totalWorkingDays, payableFromAttendance(e.attendance) + payableFromLeaves(e.leaveRequests, periodStart, periodEnd));
    const basicAmount = s.components.find((c) => c.name.trim().toLowerCase() === "basic")?.amount.toNumber() ?? 0;

    const result = computePayroll({
      wageAmount: num(s.wageAmount),
      basicAmount,
      pfRatePercent: num(s.pfRatePercent),
      professionalTax: num(s.professionalTax),
      totalWorkingDays,
      payableDays,
    });

    await db.payroll.upsert({
      where: { employeeId_periodStart: { employeeId: e.id, periodStart } },
      create: { employeeId: e.id, periodStart, periodEnd, currency: s.currency, payableDays, ...result, status: PayrollStatus.DRAFT, processedById: processedByUserId },
      update: { periodEnd, currency: s.currency, payableDays, ...result, processedById: processedByUserId },
    });
    generated += 1;
  }

  return { generated };
}

export function listCompanyPayroll(companyId: string, periodStart: Date) {
  return db.payroll.findMany({
    where: { periodStart, employee: { companyId } },
    include: { employee: { select: { id: true, firstName: true, lastName: true } } },
    orderBy: { employee: { firstName: "asc" } },
  });
}

export function listEmployeePayroll(employeeId: string) {
  return db.payroll.findMany({ where: { employeeId }, orderBy: { periodStart: "desc" } });
}

export function getPayrollById(id: string) {
  return db.payroll.findUnique({
    where: { id },
    include: { employee: { select: { id: true, companyId: true, firstName: true, lastName: true } } },
  });
}

export async function setPayrollStatus(id: string, status: PayrollStatus, companyId: string | null) {
  const payroll = await db.payroll.findUnique({ where: { id }, include: { employee: { select: { companyId: true } } } });
  if (!payroll || payroll.employee.companyId !== companyId) throw new NotFoundError("Payslip not found");
  if (status === PayrollStatus.DRAFT) throw new AppError("Cannot move a payslip back to draft");

  await db.payroll.update({
    where: { id },
    data: { status, payDate: status === PayrollStatus.PAID ? new Date() : payroll.payDate },
  });
}
