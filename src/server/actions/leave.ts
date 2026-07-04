"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { requireRole, requireUser } from "@/lib/auth/guards";
import { createLeaveSchema } from "@/lib/validations/leave";
import { approveLeave, createLeaveRequest, rejectLeave } from "@/server/services/leave-service";
import { ok, fail, toActionError, type ActionResult } from "@/lib/action-result";

/** Employee: submit a time-off request for themselves. */
export async function createLeaveRequestAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (!user.employeeId) return fail("No employee profile linked to your account");
    const data = createLeaveSchema.parse(input);
    await createLeaveRequest(user.employeeId, data);
    revalidatePath("/time-off");
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

/** HR/Admin: approve a pending request. */
export async function approveLeaveAction(requestId: string, comment?: string): Promise<ActionResult> {
  try {
    const user = await requireRole(Role.ADMIN, Role.HR);
    await approveLeave(requestId, { id: user.id, companyId: user.companyId }, comment);
    revalidatePath("/time-off");
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

/** HR/Admin: reject a pending request. */
export async function rejectLeaveAction(requestId: string, comment?: string): Promise<ActionResult> {
  try {
    const user = await requireRole(Role.ADMIN, Role.HR);
    await rejectLeave(requestId, { id: user.id, companyId: user.companyId }, comment);
    revalidatePath("/time-off");
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}
