import { PayrollStatus } from "@prisma/client";
import { PAYROLL_STATUS_META } from "@/config/payroll";
import { cn } from "@/lib/utils";

export function PayrollStatusBadge({ status }: { status: PayrollStatus }) {
  const meta = PAYROLL_STATUS_META[status];
  return <span className={cn("inline-block rounded-full px-2 py-0.5 text-xs font-medium", meta.className)}>{meta.label}</span>;
}
