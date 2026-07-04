"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { generatePayrollAction } from "@/server/actions/payroll";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Admin: pick a month (drives the table via ?month=) and generate DRAFT payslips.
export function GenerateControls({ month }: { month: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function onMonthChange(value: string) {
    const p = new URLSearchParams(sp.toString());
    if (value) p.set("month", value);
    else p.delete("month");
    router.push(`${pathname}?${p.toString()}`);
  }

  function onGenerate() {
    setMsg(null);
    startTransition(async () => {
      const res = await generatePayrollAction({ month });
      if (res.ok) {
        setMsg({ ok: true, text: `Generated ${res.data.generated} payslip(s)` });
        router.refresh();
      } else setMsg({ ok: false, text: res.error });
    });
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1.5">
        <label htmlFor="month" className="text-xs text-muted-foreground">
          Pay period
        </label>
        <Input id="month" type="month" value={month} onChange={(e) => onMonthChange(e.target.value)} className="w-48" />
      </div>
      <Button onClick={onGenerate} disabled={isPending}>
        {isPending ? "Generating…" : "Generate payroll"}
      </Button>
      {msg && <span className={msg.ok ? "text-sm text-green-600" : "text-sm text-destructive"}>{msg.text}</span>}
    </div>
  );
}
