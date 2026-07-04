import { PayrollStatus } from "@prisma/client";

export const PAYROLL_STATUS_META: Record<PayrollStatus, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "bg-muted text-muted-foreground" },
  PROCESSED: { label: "Processed", className: "bg-blue-100 text-blue-800" },
  PAID: { label: "Paid", className: "bg-green-100 text-green-800" },
};
