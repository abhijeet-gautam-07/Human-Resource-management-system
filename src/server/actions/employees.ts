"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth/guards";
import { createEmployeeSchema } from "@/lib/validations/auth";
import { createEmployee } from "@/server/services/employee-service";
import { ok, fail, toActionError, type ActionResult } from "@/lib/action-result";

// HR/Admin: provision a new employee. Returns the generated Login ID + temp
// password so the admin can hand them over (also emailed via the dev stub).
export async function createEmployeeAction(input: unknown): Promise<ActionResult<{ loginId: string; tempPassword: string }>> {
  try {
    const actor = await requireRole(Role.ADMIN, Role.HR);
    if (!actor.companyId) return fail("Your account is not linked to a company");
    const data = createEmployeeSchema.parse(input);
    const result = await createEmployee(data, actor.companyId, actor.id);
    revalidatePath("/admin/employees");
    return ok(result);
  } catch (e) {
    return toActionError(e);
  }
}
