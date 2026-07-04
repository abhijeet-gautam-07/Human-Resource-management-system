import bcrypt from "bcryptjs";
import { randomInt } from "crypto";

// Centralized password hashing so the cost factor stays consistent everywhere.
const BCRYPT_COST = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// Ambiguous-looking characters (0/O, 1/l/I) omitted for legibility.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
const DIGITS = "23456789";

/**
 * A readable temporary password issued when HR/Admin creates an employee.
 * Always satisfies passwordSchema (>=8 chars, >=1 letter, >=1 digit).
 */
export function generateTempPassword(): string {
  let out = "";
  for (let i = 0; i < 8; i++) out += LETTERS[randomInt(LETTERS.length)];
  out += DIGITS[randomInt(DIGITS.length)];
  out += DIGITS[randomInt(DIGITS.length)];
  return out; // 10 chars
}
