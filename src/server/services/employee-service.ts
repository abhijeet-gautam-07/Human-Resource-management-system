import { UserStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { hashPassword, generateTempPassword } from "@/lib/auth/password";
import { buildLoginId } from "@/lib/employee/login-id";
import { sendCredentialsEmail } from "@/lib/email";
import type { CreateEmployeeInput } from "@/lib/validations/auth";

/** Full profile for the view-only employee page (includes salary + relations). */
export function getEmployeeProfile(employeeId: string) {
  return db.employee.findUnique({
    where: { id: employeeId },
    include: {
      user: { select: { email: true, loginId: true } },
      department: { select: { name: true } },
      branch: { select: { name: true } },
      manager: { select: { firstName: true, lastName: true } },
      salaryStructure: { include: { components: { orderBy: { sortOrder: "asc" } } } },
      certifications: { orderBy: { createdAt: "desc" } },
    },
  });
}

// HR/Admin provisions a new employee. The system generates the Login ID and a
// temporary password; the employee must change it on first sign-in.
// Authorization is enforced by the calling action (requireRole ADMIN/HR).
export async function createEmployee(input: CreateEmployeeInput, companyId: string, createdByUserId: string) {
  const email = input.email.toLowerCase();

  const [existingUser, company] = await Promise.all([
    db.user.findUnique({ where: { email }, select: { id: true } }),
    db.company.findUnique({ where: { id: companyId }, select: { initials: true } }),
  ]);
  if (existingUser) throw new ConflictError("A user with this email already exists");
  if (!company) throw new NotFoundError("Company not found");

  const hireDate = input.hireDate ?? new Date();
  const joinYear = hireDate.getFullYear();

  // Per-company serial for this join year.
  const priorCount = await db.employee.count({ where: { companyId, joinYear } });
  const serial = priorCount + 1;

  const loginId = buildLoginId({ companyInitials: company.initials, firstName: input.firstName, lastName: input.lastName, joinYear, serial });
  const tempPassword = generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);

  await db.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        loginId,
        passwordHash,
        role: input.role,
        status: UserStatus.ACTIVE,
        mustChangePassword: true,
      },
    });
    await tx.employee.create({
      data: {
        userId: user.id,
        companyId,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        jobTitle: input.jobTitle ?? null,
        departmentId: input.departmentId ?? null,
        branchId: input.branchId ?? null,
        hireDate,
        joinYear,
        joinSerial: serial,
      },
    });
    await tx.activityLog.create({
      data: { userId: createdByUserId, action: "EMPLOYEE_CREATED", entityType: "User", entityId: user.id },
    });
  });

  await sendCredentialsEmail({ to: email, firstName: input.firstName, loginId, tempPassword });

  // The temp password is shown to the admin once; it is never stored in plaintext.
  return { loginId, tempPassword };
}
