"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PayrollStatus } from "@prisma/client";
import { setPayrollStatusAction } from "@/server/actions/payroll";
import { Button } from "@/components/ui/button";

// Admin: advance a payslip DRAFT → PROCESSED → PAID.
export function PayrollStatusActions({ id, status }: { id: string; status: PayrollStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function set(next: PayrollStatus) {
    setError(null);
    startTransition(async () => {
      const res = await setPayrollStatusAction(id, next);
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {status === PayrollStatus.DRAFT && (
        <Button size="sm" variant="outline" onClick={() => set(PayrollStatus.PROCESSED)} disabled={isPending}>
          Process
        </Button>
      )}
      {status === PayrollStatus.PROCESSED && (
        <Button size="sm" onClick={() => set(PayrollStatus.PAID)} disabled={isPending} className="bg-green-600 hover:bg-green-700">
          Mark paid
        </Button>
      )}
      {error && <span className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
