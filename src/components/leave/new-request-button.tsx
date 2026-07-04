"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { differenceInCalendarDays } from "date-fns";
import { LeaveType } from "@prisma/client";
import { createLeaveSchema, type CreateLeaveInput } from "@/lib/validations/leave";
import { createLeaveRequestAction } from "@/server/actions/leave";
import { LEAVE_TYPE_LABEL } from "@/config/leave";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass = cn("flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring");

export function NewRequestButton({ employeeName }: { employeeName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateLeaveInput>({ resolver: zodResolver(createLeaveSchema), defaultValues: { leaveType: LeaveType.PAID } });

  const w = watch();
  const start = w.startDate ? new Date(w.startDate as unknown as string) : null;
  const end = w.endDate ? new Date(w.endDate as unknown as string) : null;
  const duration = start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start ? Math.max(1, differenceInCalendarDays(end, start) + 1) : 0;
  const isSick = w.leaveType === LeaveType.SICK;

  function close() {
    setOpen(false);
    setError(null);
    reset({ leaveType: LeaveType.PAID });
  }

  function onSubmit(data: CreateLeaveInput) {
    setError(null);
    startTransition(async () => {
      const res = await createLeaveRequestAction(data);
      if (res.ok) {
        close();
        router.refresh();
      } else setError(res.error);
    });
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        NEW
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={close}>
          <div className="w-full max-w-md rounded-xl border bg-background p-5 shadow-lg" onMouseDown={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Time Off Request</h2>
              <button type="button" onClick={close} className="text-muted-foreground hover:text-foreground" aria-label="Close">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="space-y-1.5">
                <Label>Employee</Label>
                <Input value={employeeName} disabled readOnly />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="leaveType">Time Off Type</Label>
                <select id="leaveType" className={selectClass} {...register("leaveType")}>
                  {Object.values(LeaveType).map((t) => (
                    <option key={t} value={t}>
                      {LEAVE_TYPE_LABEL[t]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="startDate">From</Label>
                  <Input id="startDate" type="date" {...register("startDate")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="endDate">To</Label>
                  <Input id="endDate" type="date" {...register("endDate")} />
                  {errors.endDate && <p className="text-sm text-destructive">{errors.endDate.message}</p>}
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Duration: <span className="font-medium text-foreground">{duration.toFixed(2)} days</span>
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="remarks">Remarks</Label>
                <Input id="remarks" {...register("remarks")} />
              </div>

              {isSick && (
                <div className="space-y-1.5">
                  <Label htmlFor="attachmentUrl">Attachment URL (sick leave certificate)</Label>
                  <Input id="attachmentUrl" placeholder="https://…" {...register("attachmentUrl")} />
                  {errors.attachmentUrl && <p className="text-sm text-destructive">{errors.attachmentUrl.message}</p>}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={close} disabled={isPending}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending || duration === 0}>
                  {isPending ? "Submitting…" : "Submit"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
