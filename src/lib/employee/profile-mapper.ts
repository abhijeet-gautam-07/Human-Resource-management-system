import { format } from "date-fns";
import type { getEmployeeProfile } from "@/server/services/employee-service";
import type { ProfileData } from "@/components/employees/profile-view";
import { fullName, initials } from "./display";

type EmployeeProfile = NonNullable<Awaited<ReturnType<typeof getEmployeeProfile>>>;

const fmt = (d: Date | null) => (d ? format(d, "PP") : null);
const num = (d: { toNumber(): number } | null | undefined) => (d ? d.toNumber() : 0);

/** Map the Prisma profile to the view shape. `showSalary` gates the Admin-only tab. */
export function toProfileData(e: EmployeeProfile, showSalary: boolean): ProfileData {
  return {
    fullName: fullName(e),
    initials: initials(e),
    profilePictureUrl: e.profilePictureUrl,
    jobTitle: e.jobTitle,
    loginId: e.user.loginId,
    email: e.user.email,
    phone: e.phone,
    address: e.address,
    gender: e.gender,
    dateOfBirth: fmt(e.dateOfBirth),
    nationality: e.nationality,
    maritalStatus: e.maritalStatus,
    department: e.department?.name ?? null,
    branch: e.branch?.name ?? null,
    hireDate: fmt(e.hireDate),
    employmentStatus: e.employmentStatus,
    managerName: e.manager ? `${e.manager.firstName} ${e.manager.lastName}` : null,
    bankName: e.bankName,
    bankAccountNumber: e.bankAccountNumber,
    bankIfsc: e.bankIfsc,
    salary:
      showSalary && e.salaryStructure
        ? {
            currency: e.salaryStructure.currency,
            wageType: e.salaryStructure.wageType,
            wageAmount: num(e.salaryStructure.wageAmount),
            workingDaysPerWeek: e.salaryStructure.workingDaysPerWeek,
            pfRatePercent: num(e.salaryStructure.pfRatePercent),
            professionalTax: num(e.salaryStructure.professionalTax),
            components: e.salaryStructure.components.map((c) => ({
              name: c.name,
              computationType: c.computationType,
              base: c.base,
              rate: num(c.rate),
              amount: num(c.amount),
            })),
          }
        : null,
  };
}
