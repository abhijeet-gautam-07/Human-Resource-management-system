"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/guards";
import { checkIn, checkOut } from "@/server/services/attendance-service";
import { ok, fail, toActionError, type ActionResult } from "@/lib/action-result";

// Employees mark their own attendance. employeeId comes from the session — never
// from the client.
export async function checkInAction(): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (!user.employeeId) return fail("No employee profile linked to your account");
    await checkIn(user.employeeId);
    revalidatePath("/employees");
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

export async function checkOutAction(): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (!user.employeeId) return fail("No employee profile linked to your account");
    await checkOut(user.employeeId);
    revalidatePath("/employees");
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}
