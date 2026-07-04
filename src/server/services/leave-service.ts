import { differenceInCalendarDays } from "date-fns";
import { LeaveStatus, LeaveType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError, NotFoundError } from "@/lib/errors";
import { dayKey } from "@/lib/date";
import { LEAVE_ALLOCATIONS } from "@/config/leave";
import type { CreateLeaveInput } from "@/lib/validations/leave";

// Inclusive calendar-day count for a leave range (>= 1 day).
export function leaveDays(start: Date, end: Date): number {
  return Math.max(1, differenceInCalendarDays(end, start) + 1);
}

const num = (d: Prisma.Decimal) => d.toNumber();

// ---- Balances -------------------------------------------------------------

export type BalanceView = { allocated: number; used: number; available: number };

/** Paid + Sick balances for the year (defaults applied when no row exists yet). */
export async function getBalances(employeeId: string, year: number): Promise<Record<"PAID" | "SICK", BalanceView>> {
  const rows = await db.leaveBalance.findMany({
    where: { employeeId, year, leaveType: { in: [LeaveType.PAID, LeaveType.SICK] } },
  });

  const build = (type: "PAID" | "SICK"): BalanceView => {
    const row = rows.find((r) => r.leaveType === type);
    const allocated = row ? num(row.allocatedDays) : LEAVE_ALLOCATIONS[type];
    const used = row ? num(row.usedDays) : 0;
    return { allocated, used, available: Math.max(0, allocated - used) };
  };

  return { PAID: build("PAID"), SICK: build("SICK") };
}

// ---- Requests -------------------------------------------------------------

export async function createLeaveRequest(employeeId: string, input: CreateLeaveInput) {
  const duration = leaveDays(input.startDate, input.endDate);
  return db.leaveRequest.create({
    data: {
      employeeId,
      leaveType: input.leaveType,
      startDate: dayKey(input.startDate),
      endDate: dayKey(input.endDate),
      durationDays: duration,
      remarks: input.remarks || null,
      attachmentUrl: input.attachmentUrl || null,
      status: LeaveStatus.PENDING,
    },
  });
}

export function listMyRequests(employeeId: string) {
  return db.leaveRequest.findMany({ where: { employeeId }, orderBy: { createdAt: "desc" } });
}

export function listCompanyRequests(companyId: string) {
  return db.leaveRequest.findMany({
    where: { employee: { companyId } },
    include: { employee: { select: { firstName: true, lastName: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
}

// ---- Review (HR/Admin) ----------------------------------------------------

export async function approveLeave(requestId: string, reviewer: { id: string; companyId: string | null }, comment?: string) {
  const req = await db.leaveRequest.findUnique({ where: { id: requestId }, include: { employee: { select: { companyId: true } } } });
  if (!req || req.employee.companyId !== reviewer.companyId) throw new NotFoundError("Request not found");
  if (req.status !== LeaveStatus.PENDING) throw new AppError("This request has already been reviewed");

  const duration = num(req.durationDays);

  await db.$transaction(async (tx) => {
    // Paid/Sick draw down a balance; Unpaid does not.
    if (req.leaveType !== LeaveType.UNPAID) {
      const year = req.startDate.getFullYear();
      const allocated = LEAVE_ALLOCATIONS[req.leaveType === LeaveType.PAID ? "PAID" : "SICK"];
      const balance = await tx.leaveBalance.upsert({
        where: { employeeId_leaveType_year: { employeeId: req.employeeId, leaveType: req.leaveType, year } },
        create: { employeeId: req.employeeId, leaveType: req.leaveType, year, allocatedDays: allocated, usedDays: 0 },
        update: {},
      });
      const newUsed = num(balance.usedDays) + duration;
      if (newUsed > num(balance.allocatedDays)) throw new AppError("Insufficient leave balance to approve");
      await tx.leaveBalance.update({ where: { id: balance.id }, data: { usedDays: newUsed } });
    }

    await tx.leaveRequest.update({
      where: { id: requestId },
      data: { status: LeaveStatus.APPROVED, reviewedById: reviewer.id, reviewedAt: new Date(), reviewComment: comment || null },
    });
  });
}

export async function rejectLeave(requestId: string, reviewer: { id: string; companyId: string | null }, comment?: string) {
  const req = await db.leaveRequest.findUnique({ where: { id: requestId }, include: { employee: { select: { companyId: true } } } });
  if (!req || req.employee.companyId !== reviewer.companyId) throw new NotFoundError("Request not found");
  if (req.status !== LeaveStatus.PENDING) throw new AppError("This request has already been reviewed");

  await db.leaveRequest.update({
    where: { id: requestId },
    data: { status: LeaveStatus.REJECTED, reviewedById: reviewer.id, reviewedAt: new Date(), reviewComment: comment || null },
  });
}
