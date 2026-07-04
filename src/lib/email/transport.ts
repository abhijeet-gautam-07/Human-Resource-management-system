// Email transport. Dev uses a console stub so onboarding/reset flows can be
// built and tested without an external provider. Swap `sendEmail` for a real
// provider (Resend, Nodemailer, SES...) later without touching call sites.

export interface EmailMessage {
  to: string;
  subject: string;
  /** Plain-text body. HTML can be added when a real provider is wired in. */
  text: string;
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    // TODO(email): integrate a real provider before shipping to production.
    throw new Error("No production email provider configured. See lib/email/transport.ts");
  }

  // Dev stub: log the message (including any links) to the server console.
  console.info(
    ["", "──── DEV EMAIL ────", `To:      ${message.to}`, `Subject: ${message.subject}`, "", message.text, "───────────────────", ""].join("\n"),
  );
}
