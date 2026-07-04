"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { requireRole, requireSelfOrManager, isManager } from "@/lib/auth/guards";
import { certificationSchema, updatePersonalSchema, updatePrivateInfoSchema, updateSalarySchema } from "@/lib/validations/employee";
import { addCertification, deleteCertification, updatePersonal, updatePrivateInfo, updateSalary } from "@/server/services/profile-service";
import { ok, toActionError, type ActionResult } from "@/lib/action-result";

function revalidateProfile(employeeId: string) {
  revalidatePath("/profile");
  revalidatePath(`/employees/${employeeId}`);
  revalidatePath(`/employees/${employeeId}/edit`);
}

export async function updatePersonalAction(employeeId: string, input: unknown): Promise<ActionResult> {
  try {
    const user = await requireSelfOrManager(employeeId);
    const data = updatePersonalSchema.parse(input);
    await updatePersonal(employeeId, data, isManager(user.role));
    revalidateProfile(employeeId);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

export async function updatePrivateInfoAction(employeeId: string, input: unknown): Promise<ActionResult> {
  try {
    await requireSelfOrManager(employeeId);
    const data = updatePrivateInfoSchema.parse(input);
    await updatePrivateInfo(employeeId, data);
    revalidateProfile(employeeId);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

/** Salary editing is Admin-only (Salary Info tab visibility per the wireframe). */
export async function updateSalaryAction(employeeId: string, input: unknown): Promise<ActionResult> {
  try {
    const user = await requireRole(Role.ADMIN);
    const data = updateSalarySchema.parse(input);
    await updateSalary(employeeId, data, user.id);
    revalidateProfile(employeeId);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

export async function addCertificationAction(employeeId: string, input: unknown): Promise<ActionResult> {
  try {
    await requireSelfOrManager(employeeId);
    const data = certificationSchema.parse(input);
    await addCertification(employeeId, data);
    revalidateProfile(employeeId);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

export async function deleteCertificationAction(employeeId: string, certificationId: string): Promise<ActionResult> {
  try {
    await requireSelfOrManager(employeeId);
    await deleteCertification(employeeId, certificationId);
    revalidateProfile(employeeId);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}
