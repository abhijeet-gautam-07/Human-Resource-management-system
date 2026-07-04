"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import { changePasswordSchema, forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema } from "@/lib/validations/auth";
import { requireUser } from "@/lib/auth/guards";
import { registerCompany } from "@/server/services/company-service";
import { changePassword, requestPasswordReset, resetPassword } from "@/server/services/auth-service";
import { ok, fail, toActionError, type ActionResult } from "@/lib/action-result";

/** Public: register a company + first admin, then sign that admin in. */
export async function signUpAction(input: unknown): Promise<ActionResult> {
  let credentials: { identifier: string; password: string } | null = null;
  try {
    const data = signUpSchema.parse(input);
    await registerCompany(data);
    credentials = { identifier: data.email, password: data.password };
  } catch (e) {
    return toActionError(e);
  }

  try {
    await signIn("credentials", { ...credentials, redirectTo: "/employees" });
    return ok(undefined);
  } catch (error) {
    if (error instanceof AuthError) return fail("Account created — please sign in.");
    throw error; // propagate the redirect signal
  }
}

/** Sign in with a Login ID or email. On success, redirects (throws NEXT_REDIRECT). */
export async function signInAction(input: unknown): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return fail("Enter your Login ID/email and password");

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/employees" });
    return ok(undefined);
  } catch (error) {
    if (error instanceof AuthError) return fail("Invalid Login ID/email or password");
    throw error; // propagate the redirect signal
  }
}

/** Sign out and return to the sign-in screen. */
export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/sign-in" });
}

/**
 * Authenticated: change password (also clears the forced-change flag). On
 * success, re-issues the session with the new password so the JWT no longer
 * carries mustChangePassword, then redirects to the dashboard.
 */
export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  let identifier: string;
  let newPassword: string;
  try {
    const user = await requireUser();
    const data = changePasswordSchema.parse(input);
    await changePassword(user.id, data);
    identifier = user.email ?? "";
    newPassword = data.password;
  } catch (e) {
    return toActionError(e);
  }

  try {
    await signIn("credentials", { identifier, password: newPassword, redirectTo: "/employees" });
    return ok(undefined);
  } catch (error) {
    if (error instanceof AuthError) return fail("Password changed — please sign in again.");
    throw error; // propagate the redirect signal
  }
}

/** Public: request a password reset link. Always succeeds (no user enumeration). */
export async function forgotPasswordAction(input: unknown): Promise<ActionResult> {
  try {
    const data = forgotPasswordSchema.parse(input);
    await requestPasswordReset(data.email);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}

/** Public: set a new password using a reset token. */
export async function resetPasswordAction(input: unknown): Promise<ActionResult> {
  try {
    const data = resetPasswordSchema.parse(input);
    await resetPassword(data);
    return ok(undefined);
  } catch (e) {
    return toActionError(e);
  }
}
