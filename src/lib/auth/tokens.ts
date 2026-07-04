import { randomBytes } from "crypto";

// Opaque, URL-safe tokens for password resets.
export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

export function expiresInMs(ms: number): Date {
  return new Date(Date.now() + ms);
}
