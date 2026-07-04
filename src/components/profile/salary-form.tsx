"use client";

import { useState, useTransition } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ComponentBase, ComputationType, WageType } from "@prisma/client";
import { updateSalarySchema, type UpdateSalaryInput } from "@/lib/validations/employee";
import { updateSalaryAction } from "@/server/actions/profile";
import { computeComponents, totalComponents } from "@/lib/salary/compute";
import type { SalaryValues } from "@/lib/employee/editable-mapper";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass = cn("flex h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring");

function buildDefaults(values: SalaryValues | null): UpdateSalaryInput {
  if (!values) {
    return {
      currency: "INR",
      wageType: WageType.FIXED,
      wageAmount: 0,
      workingDaysPerWeek: 5,
      workingHoursPerDay: 8,
      pfRatePercent: 12,
      professionalTax: 0,
      components: [{ name: "Basic", computationType: ComputationType.PERCENTAGE, base: ComponentBase.WAGE, rate: 40 }],
    };
  }
  return {
    currency: values.currency,
    wageType: values.wageType as WageType,
    wageAmount: values.wageAmount,
    workingDaysPerWeek: values.workingDaysPerWeek,
    workingHoursPerDay: values.workingHoursPerDay,
    pfRatePercent: values.pfRatePercent,
    professionalTax: values.professionalTax,
    components: values.components.map((c) => ({
      name: c.name,
      computationType: c.computationType as ComputationType,
      base: (c.base ?? ComponentBase.WAGE) as ComponentBase,
      rate: c.rate,
    })),
  };
}

export function SalaryForm({ employeeId, values }: { employeeId: string; values: SalaryValues | null }) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const { register, handleSubmit, control, watch } = useForm<UpdateSalaryInput>({
    resolver: zodResolver(updateSalarySchema),
    defaultValues: buildDefaults(values),
  });
  const { fields, append, remove } = useFieldArray({ control, name: "components" });

  const w = watch();
  const wageAmount = Number(w.wageAmount) || 0;
  const currency = w.currency || "INR";
  const computed = computeComponents(
    wageAmount,
    (w.components ?? []).map((c) => ({
      name: c?.name ?? "",
      computationType: (c?.computationType as ComputationType) ?? ComputationType.FIXED_AMOUNT,
      base: (c?.base as ComponentBase | null) ?? null,
      rate: Number(c?.rate) || 0,
    })),
  );
  const total = totalComponents(computed);
  const over = total > wageAmount;

  const money = (n: number) => {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
    } catch {
      return `${currency} ${n.toFixed(2)}`;
    }
  };

  function onSubmit(data: UpdateSalaryInput) {
    setStatus(null);
    startTransition(async () => {
      const res = await updateSalaryAction(employeeId, data);
      setStatus(res.ok ? { ok: true, msg: "Salary saved" } : { ok: false, msg: res.error });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {status && <p className={cn("text-sm", status.ok ? "text-green-600" : "text-destructive")}>{status.msg}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="wageType">Wage type</Label>
          <select id="wageType" className={selectClass} {...register("wageType")}>
            <option value={WageType.FIXED}>Fixed</option>
            <option value={WageType.HOURLY}>Hourly</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="wageAmount">Wage amount</Label>
          <Input id="wageAmount" type="number" step="0.01" {...register("wageAmount")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="currency">Currency</Label>
          <Input id="currency" {...register("currency")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="workingDaysPerWeek">Working days / week</Label>
          <Input id="workingDaysPerWeek" type="number" {...register("workingDaysPerWeek")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="workingHoursPerDay">Hours / day</Label>
          <Input id="workingHoursPerDay" type="number" step="0.5" {...register("workingHoursPerDay")} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pfRatePercent">PF rate (%)</Label>
          <Input id="pfRatePercent" type="number" step="0.01" {...register("pfRatePercent")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="professionalTax">Professional tax</Label>
          <Input id="professionalTax" type="number" step="0.01" {...register("professionalTax")} />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Salary components</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", computationType: ComputationType.PERCENTAGE, base: ComponentBase.WAGE, rate: 0 })}>
            + Add component
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="py-2 font-medium">Name</th>
                <th className="py-2 font-medium">Type</th>
                <th className="py-2 font-medium">Basis</th>
                <th className="py-2 font-medium">Rate / Amount</th>
                <th className="py-2 text-right font-medium">Computed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {fields.map((field, i) => {
                const isPct = (w.components?.[i]?.computationType as ComputationType) === ComputationType.PERCENTAGE;
                return (
                  <tr key={field.id} className="border-b last:border-0 align-top">
                    <td className="py-2 pr-2">
                      <Input {...register(`components.${i}.name`)} placeholder="Basic" />
                    </td>
                    <td className="py-2 pr-2">
                      <select className={selectClass} {...register(`components.${i}.computationType`)}>
                        <option value={ComputationType.PERCENTAGE}>Percentage</option>
                        <option value={ComputationType.FIXED_AMOUNT}>Fixed</option>
                      </select>
                    </td>
                    <td className="py-2 pr-2">
                      <select className={selectClass} disabled={!isPct} {...register(`components.${i}.base`)}>
                        <option value={ComponentBase.WAGE}>Wage</option>
                        <option value={ComponentBase.BASIC}>Basic</option>
                      </select>
                    </td>
                    <td className="py-2 pr-2">
                      <Input type="number" step="0.01" {...register(`components.${i}.rate`)} />
                    </td>
                    <td className="py-2 text-right tabular-nums">{money(computed[i]?.amount ?? 0)}</td>
                    <td className="py-2 pl-2 text-right">
                      <button type="button" onClick={() => remove(i)} className="text-xs text-destructive hover:underline">
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="py-2 text-right text-xs text-muted-foreground">
                  Total components
                </td>
                <td className={cn("py-2 text-right font-medium tabular-nums", over && "text-destructive")}>{money(total)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {over && <p className="text-sm text-destructive">Components total exceeds the wage ({money(wageAmount)}).</p>}
      </div>

      <Button type="submit" disabled={isPending || over}>
        {isPending ? "Saving…" : "Save salary"}
      </Button>
    </form>
  );
}
