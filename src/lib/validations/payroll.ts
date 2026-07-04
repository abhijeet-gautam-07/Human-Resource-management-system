import { z } from "zod";
import { PayrollStatus } from "@prisma/client";

// Month picker value from <input type="month"> is "yyyy-MM".
export const generatePayrollSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, "Pick a month"),
});

export const payrollStatusSchema = z.object({
  id: z.string().cuid(),
  status: z.nativeEnum(PayrollStatus),
});

/** Parse "yyyy-MM" to the first day of that month (local). */
export function monthToDate(month: string): Date {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1);
}
