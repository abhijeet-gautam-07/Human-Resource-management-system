"use server";

import { revalidatePath } from "next/cache";
import { PayrollStatus, Role } from "@prisma/client";
import { requireRole } from "@/lib/auth/guards";
import { generatePayrollSchema, monthToDate, payrollStatusSchema } from "@/lib/validations/payroll";
import { generatePayrollForPeriod, setPayrollStatus } from "@/server/services/payroll-service";
import { ok, fail, toActionError, type ActionResult } from "@/lib/action-result";

/** Admin: generate/refresh DRAFT payslips for a month. */
export async function generatePayrollAction(input: unknown): Promise<ActionResult<{ generated: number }>> {
  try {
    const user = await requireRole(Role.ADMIN);
    if (!user.companyId) return fail("Your account is not linked to a company");
    const { month } = generatePayrollSchema.parse(input);
    const result = await generatePayrollForPeriod(user.companyId, monthToDate(month), user.id);
    revalidatePath("/payroll");
    return ok(result);
  } catch (e) {
    return toActionError(e);
  }
}

/** Admin: mark a payslip PROCESSED or PAID. */
export async function setPayrollStatusAction(id: string, status: PayrollStatus): Promise<ActionResult> {
  try {
    const user = await requireRole(Role.ADMIN);
    const data = payrollStatusSchema.parse({ id, status });
    await setPayrollStatus(data.id, data.status, user.companyId);
    revalidatePath("/payroll");
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}
