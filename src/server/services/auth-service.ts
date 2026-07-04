import { TokenType, UserStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError, InvalidTokenError, NotFoundError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { generateToken, expiresInMs, PASSWORD_RESET_TTL_MS } from "@/lib/auth/tokens";
import { sendPasswordResetEmail } from "@/lib/email";
import type { ChangePasswordInput, ResetPasswordInput } from "@/lib/validations/auth";

/**
 * Change the signed-in user's password. Verifies the current password and clears
 * the forced-change flag (used for the temp-password first-login flow).
 */
export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("User not found");

  const ok = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!ok) throw new AppError("Current password is incorrect");

  const passwordHash = await hashPassword(input.password);
  await db.user.update({ where: { id: userId }, data: { passwordHash, mustChangePassword: false } });
}

/**
 * Issue a password-reset token and email it. Always resolves silently — no
 * indication of whether the email exists (prevents user enumeration).
 */
export async function requestPasswordReset(email: string) {
  const user = await db.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || user.status !== UserStatus.ACTIVE) return;

  const token = generateToken();
  await db.verificationToken.create({
    data: { userId: user.id, token, type: TokenType.PASSWORD_RESET, expiresAt: expiresInMs(PASSWORD_RESET_TTL_MS) },
  });

  await sendPasswordResetEmail({ to: user.email, token });
}

/** Consume a reset token and set the new password. */
export async function resetPassword(input: ResetPasswordInput) {
  const record = await db.verificationToken.findUnique({ where: { token: input.token } });
  if (!record || record.type !== TokenType.PASSWORD_RESET || record.expiresAt < new Date()) {
    throw new InvalidTokenError();
  }

  const passwordHash = await hashPassword(input.password);
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash, mustChangePassword: false } });
    await tx.verificationToken.deleteMany({ where: { userId: record.userId, type: TokenType.PASSWORD_RESET } });
  });
}
