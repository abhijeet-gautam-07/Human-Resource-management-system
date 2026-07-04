import { sendEmail } from "./transport";

// Domain email senders. Compose the message + link; delegate delivery to the
// transport. Links use AUTH_URL so they resolve in any environment.

function appUrl(path: string): string {
  const base = process.env.AUTH_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}${path}`;
}

/** Sent when HR/Admin provisions an employee: their Login ID + temp password. */
export async function sendCredentialsEmail(params: {
  to: string;
  firstName: string;
  loginId: string;
  tempPassword: string;
}): Promise<void> {
  await sendEmail({
    to: params.to,
    subject: "Your HRMS account is ready",
    text: [
      `Hi ${params.firstName},`,
      "",
      "An account has been created for you. Sign in with:",
      `  Login ID: ${params.loginId}`,
      `  Temporary password: ${params.tempPassword}`,
      "",
      `Sign in: ${appUrl("/sign-in")}`,
      "You'll be asked to set a new password on first sign-in.",
    ].join("\n"),
  });
}

export async function sendPasswordResetEmail(params: { to: string; token: string }): Promise<void> {
  const link = appUrl(`/reset-password?token=${params.token}`);
  await sendEmail({
    to: params.to,
    subject: "Reset your HRMS password",
    text: ["Someone requested a password reset for your account.", "", "Reset it here:", link, "", "If this wasn't you, you can ignore this email. The link expires in 1 hour."].join("\n"),
  });
}
