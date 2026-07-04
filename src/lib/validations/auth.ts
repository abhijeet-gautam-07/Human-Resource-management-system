import { z } from "zod";
import { Role } from "@prisma/client";

// Shared validation for auth flows. Used by both the client forms (RHF resolver)
// and the server actions/services. Always re-validate on the server.

/** Min 8 chars, at least one letter and one number. See CLAUDE.md §5. */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

const optionalCuid = z.preprocess((v) => (v === "" ? undefined : v), z.string().cuid().optional());

/** Company registration (public sign-up) — creates the company + first Admin. */
export const signUpSchema = z
  .object({
    companyName: z.string().trim().min(2, "Company name is required"),
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    email: z.string().email(),
    phone: z.string().trim().min(1, "Phone is required"),
    logoUrl: z.string().url().optional().or(z.literal("").transform(() => undefined)),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** Sign in with a Login ID or email, plus password. */
export const signInSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your Login ID or email"),
  password: z.string().min(1, "Password is required"),
});

/** HR/Admin provisioning form — the system generates the Login ID + temp password. */
export const createEmployeeSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().email(),
  phone: z.string().trim().optional(),
  role: z.enum([Role.HR, Role.EMPLOYEE]),
  jobTitle: z.string().trim().optional(),
  departmentId: optionalCuid,
  branchId: optionalCuid,
  // ISO date string from the form's date input.
  hireDate: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.date().optional()),
});

/** Authenticated password change (also used for the forced first-login change). */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
