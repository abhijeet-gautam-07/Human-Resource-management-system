import { ComputationType } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { computeComponents, totalComponents } from "@/lib/salary/compute";
import type { CertificationInput, UpdatePersonalInput, UpdatePrivateInfoInput, UpdateSalaryInput } from "@/lib/validations/employee";

// Profile edits. Authorization is enforced by the calling actions; `canEditJob`
// gates the manager-only fields on the Personal tab.

export async function updatePersonal(employeeId: string, input: UpdatePersonalInput, canEditJob: boolean) {
  const data: Record<string, unknown> = {
    phone: input.phone || null,
    address: input.address || null,
    profilePictureUrl: input.profilePictureUrl || null,
  };
  if (canEditJob) {
    if (input.firstName) data.firstName = input.firstName;
    if (input.lastName) data.lastName = input.lastName;
    data.jobTitle = input.jobTitle || null;
    data.departmentId = input.departmentId ?? null;
    data.branchId = input.branchId ?? null;
    if (input.employmentStatus) data.employmentStatus = input.employmentStatus;
  }
  await db.employee.update({ where: { id: employeeId }, data });
}

export async function updatePrivateInfo(employeeId: string, input: UpdatePrivateInfoInput) {
  await db.employee.update({
    where: { id: employeeId },
    data: {
      dateOfBirth: input.dateOfBirth ?? null,
      gender: input.gender || null,
      nationality: input.nationality || null,
      maritalStatus: input.maritalStatus || null,
      personalEmail: input.personalEmail || null,
      bankName: input.bankName || null,
      bankAccountNumber: input.bankAccountNumber || null,
      bankIfsc: input.bankIfsc || null,
    },
  });
}

export async function updateSalary(employeeId: string, input: UpdateSalaryInput, updatedByUserId: string) {
  const computed = computeComponents(
    input.wageAmount,
    input.components.map((c) => ({ name: c.name, computationType: c.computationType, base: c.base ?? null, rate: c.rate })),
  );
  if (totalComponents(computed) > input.wageAmount) {
    throw new AppError("Salary components exceed the defined wage");
  }

  await db.$transaction(async (tx) => {
    const structure = await tx.salaryStructure.upsert({
      where: { employeeId },
      create: {
        employeeId,
        currency: input.currency,
        wageType: input.wageType,
        wageAmount: input.wageAmount,
        workingDaysPerWeek: input.workingDaysPerWeek,
        workingHoursPerDay: input.workingHoursPerDay,
        pfRatePercent: input.pfRatePercent,
        professionalTax: input.professionalTax,
        updatedById: updatedByUserId,
      },
      update: {
        currency: input.currency,
        wageType: input.wageType,
        wageAmount: input.wageAmount,
        workingDaysPerWeek: input.workingDaysPerWeek,
        workingHoursPerDay: input.workingHoursPerDay,
        pfRatePercent: input.pfRatePercent,
        professionalTax: input.professionalTax,
        updatedById: updatedByUserId,
      },
    });

    // Replace components with the freshly computed set.
    await tx.salaryComponent.deleteMany({ where: { salaryStructureId: structure.id } });
    await tx.salaryComponent.createMany({
      data: computed.map((c, i) => ({
        salaryStructureId: structure.id,
        name: c.name,
        computationType: c.computationType,
        base: c.computationType === ComputationType.PERCENTAGE ? c.base : null,
        rate: c.rate,
        amount: c.amount,
        sortOrder: i,
      })),
    });
  });
}

export async function addCertification(employeeId: string, input: CertificationInput) {
  await db.employeeCertification.create({
    data: { employeeId, name: input.name, issuer: input.issuer || null, issueDate: input.issueDate ?? null },
  });
}

export async function deleteCertification(employeeId: string, certificationId: string) {
  // Scope by employeeId so one employee can't delete another's records.
  await db.employeeCertification.deleteMany({ where: { id: certificationId, employeeId } });
}
