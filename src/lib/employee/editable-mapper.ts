import { format } from "date-fns";
import type { getEmployeeProfile } from "@/server/services/employee-service";
import { fullName, initials } from "./display";

type EmployeeProfile = NonNullable<Awaited<ReturnType<typeof getEmployeeProfile>>>;

const dateInput = (d: Date | null) => (d ? format(d, "yyyy-MM-dd") : "");
const num = (d: { toNumber(): number }) => d.toNumber();

export type PersonalValues = {
  firstName: string;
  lastName: string;
  jobTitle: string;
  departmentId: string;
  branchId: string;
  employmentStatus: string;
  phone: string;
  address: string;
  profilePictureUrl: string;
};

export type PrivateInfoValues = {
  dateOfBirth: string;
  gender: string;
  nationality: string;
  maritalStatus: string;
  personalEmail: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
};

export type SalaryValues = {
  currency: string;
  wageType: string;
  wageAmount: number;
  workingDaysPerWeek: number;
  workingHoursPerDay: number;
  pfRatePercent: number;
  professionalTax: number;
  components: { name: string; computationType: string; base: string | null; rate: number }[];
};

export type CertificationView = { id: string; name: string; issuer: string | null; issueDate: string | null };

export type EditableProfile = {
  header: { fullName: string; initials: string; loginId: string | null; profilePictureUrl: string | null };
  personal: PersonalValues;
  privateInfo: PrivateInfoValues;
  salary: SalaryValues | null;
  certifications: CertificationView[];
};

export function toEditableProfile(e: EmployeeProfile): EditableProfile {
  return {
    header: { fullName: fullName(e), initials: initials(e), loginId: e.user.loginId, profilePictureUrl: e.profilePictureUrl },
    personal: {
      firstName: e.firstName,
      lastName: e.lastName,
      jobTitle: e.jobTitle ?? "",
      departmentId: e.departmentId ?? "",
      branchId: e.branchId ?? "",
      employmentStatus: e.employmentStatus,
      phone: e.phone ?? "",
      address: e.address ?? "",
      profilePictureUrl: e.profilePictureUrl ?? "",
    },
    privateInfo: {
      dateOfBirth: dateInput(e.dateOfBirth),
      gender: e.gender ?? "",
      nationality: e.nationality ?? "",
      maritalStatus: e.maritalStatus ?? "",
      personalEmail: e.personalEmail ?? "",
      bankName: e.bankName ?? "",
      bankAccountNumber: e.bankAccountNumber ?? "",
      bankIfsc: e.bankIfsc ?? "",
    },
    salary: e.salaryStructure
      ? {
          currency: e.salaryStructure.currency,
          wageType: e.salaryStructure.wageType,
          wageAmount: num(e.salaryStructure.wageAmount),
          workingDaysPerWeek: e.salaryStructure.workingDaysPerWeek,
          workingHoursPerDay: num(e.salaryStructure.workingHoursPerDay),
          pfRatePercent: num(e.salaryStructure.pfRatePercent),
          professionalTax: num(e.salaryStructure.professionalTax),
          components: e.salaryStructure.components.map((c) => ({ name: c.name, computationType: c.computationType, base: c.base, rate: num(c.rate) })),
        }
      : null,
    certifications: e.certifications.map((c) => ({ id: c.id, name: c.name, issuer: c.issuer, issueDate: c.issueDate ? format(c.issueDate, "PP") : null })),
  };
}
