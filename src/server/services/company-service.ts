import { Role, UserStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { ConflictError } from "@/lib/errors";
import { hashPassword } from "@/lib/auth/password";
import { companyInitials, buildLoginId } from "@/lib/employee/login-id";
import type { SignUpInput } from "@/lib/validations/auth";

// Company registration (public sign-up). Creates the Company plus its first
// Admin user + employee profile. The admin chooses their own password, so no
// forced change on first login.
export async function registerCompany(input: SignUpInput) {
  const email = input.email.toLowerCase();

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new ConflictError("An account with this email already exists");

  const initials = companyInitials(input.companyName);
  const joinYear = new Date().getFullYear();
  const passwordHash = await hashPassword(input.password);
  const loginId = buildLoginId({ companyInitials: initials, firstName: input.firstName, lastName: input.lastName, joinYear, serial: 1 });

  const company = await db.$transaction(async (tx) => {
    const created = await tx.company.create({
      data: { name: input.companyName, initials, logoUrl: input.logoUrl ?? null },
    });

    const user = await tx.user.create({
      data: {
        email,
        loginId,
        passwordHash,
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        mustChangePassword: false,
        emailVerified: new Date(),
      },
    });

    await tx.employee.create({
      data: {
        userId: user.id,
        companyId: created.id,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        hireDate: new Date(),
        joinYear,
        joinSerial: 1,
      },
    });

    return created;
  });

  return { companyId: company.id, loginId };
}
