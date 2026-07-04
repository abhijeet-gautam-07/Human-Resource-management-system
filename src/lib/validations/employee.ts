import { z } from "zod";
import { ComputationType, ComponentBase, EmploymentStatus, WageType } from "@prisma/client";

// Profile edit validation. Shared by the client forms and the server actions.

const optionalCuid = z.preprocess((v) => (v === "" ? undefined : v), z.string().cuid().optional());
const emptyToUndefined = (v: unknown) => (v === "" || v == null ? undefined : v);
const optionalDate = z.preprocess((v) => emptyToUndefined(v), z.coerce.date().optional());
const trimmed = z.string().trim();

// Personal tab. Job-related fields are only applied server-side for managers.
export const updatePersonalSchema = z.object({
  firstName: trimmed.min(1).optional(),
  lastName: trimmed.min(1).optional(),
  phone: trimmed.optional(),
  address: trimmed.optional(),
  profilePictureUrl: z.preprocess(emptyToUndefined, z.string().url().optional()),
  jobTitle: trimmed.optional(),
  departmentId: optionalCuid,
  branchId: optionalCuid,
  employmentStatus: z.nativeEnum(EmploymentStatus).optional(),
});

// Private Info tab.
export const updatePrivateInfoSchema = z.object({
  dateOfBirth: optionalDate,
  gender: trimmed.optional(),
  nationality: trimmed.optional(),
  maritalStatus: trimmed.optional(),
  personalEmail: z.preprocess(emptyToUndefined, z.string().email().optional()),
  bankName: trimmed.optional(),
  bankAccountNumber: trimmed.optional(),
  bankIfsc: trimmed.optional(),
});

export const salaryComponentInputSchema = z
  .object({
    name: trimmed.min(1, "Component name is required"),
    computationType: z.nativeEnum(ComputationType),
    base: z.nativeEnum(ComponentBase).nullable().optional(),
    rate: z.coerce.number().min(0, "Rate must be ≥ 0"),
  })
  .refine((c) => c.computationType !== ComputationType.PERCENTAGE || c.base != null, {
    message: "Choose a basis (Wage or Basic) for a percentage",
    path: ["base"],
  });

// Salary Info tab (Admin only).
export const updateSalarySchema = z.object({
  currency: trimmed.min(1).default("INR"),
  wageType: z.nativeEnum(WageType),
  wageAmount: z.coerce.number().min(0),
  workingDaysPerWeek: z.coerce.number().int().min(1).max(7),
  workingHoursPerDay: z.coerce.number().min(0).max(24),
  pfRatePercent: z.coerce.number().min(0).max(100),
  professionalTax: z.coerce.number().min(0),
  components: z.array(salaryComponentInputSchema),
});

export const certificationSchema = z.object({
  name: trimmed.min(1, "Name is required"),
  issuer: trimmed.optional(),
  issueDate: optionalDate,
});

export type UpdatePersonalInput = z.infer<typeof updatePersonalSchema>;
export type UpdatePrivateInfoInput = z.infer<typeof updatePrivateInfoSchema>;
export type UpdateSalaryInput = z.infer<typeof updateSalarySchema>;
export type CertificationInput = z.infer<typeof certificationSchema>;
