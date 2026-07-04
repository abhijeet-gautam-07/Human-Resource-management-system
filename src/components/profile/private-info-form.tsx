"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updatePrivateInfoSchema, type UpdatePrivateInfoInput } from "@/lib/validations/employee";
import { updatePrivateInfoAction } from "@/server/actions/profile";
import type { PrivateInfoValues } from "@/lib/employee/editable-mapper";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PrivateInfoForm({ employeeId, values }: { employeeId: string; values: PrivateInfoValues }) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdatePrivateInfoInput>({
    resolver: zodResolver(updatePrivateInfoSchema),
    defaultValues: {
      dateOfBirth: values.dateOfBirth as unknown as UpdatePrivateInfoInput["dateOfBirth"],
      gender: values.gender,
      nationality: values.nationality,
      maritalStatus: values.maritalStatus,
      personalEmail: values.personalEmail,
      bankName: values.bankName,
      bankAccountNumber: values.bankAccountNumber,
      bankIfsc: values.bankIfsc,
    },
  });

  function onSubmit(data: UpdatePrivateInfoInput) {
    setStatus(null);
    startTransition(async () => {
      const res = await updatePrivateInfoAction(employeeId, data);
      setStatus(res.ok ? { ok: true, msg: "Saved" } : { ok: false, msg: res.error });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {status && <p className={cn("text-sm", status.ok ? "text-green-600" : "text-destructive")}>{status.msg}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="dateOfBirth">Date of birth</Label>
          <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="gender">Gender</Label>
          <Input id="gender" {...register("gender")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="nationality">Nationality</Label>
          <Input id="nationality" {...register("nationality")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="maritalStatus">Marital status</Label>
          <Input id="maritalStatus" {...register("maritalStatus")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="personalEmail">Personal email</Label>
          <Input id="personalEmail" type="email" {...register("personalEmail")} />
          {errors.personalEmail && <p className="text-sm text-destructive">{errors.personalEmail.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="bankName">Bank</Label>
          <Input id="bankName" {...register("bankName")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bankAccountNumber">Account number</Label>
          <Input id="bankAccountNumber" {...register("bankAccountNumber")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bankIfsc">IFSC</Label>
          <Input id="bankIfsc" {...register("bankIfsc")} />
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
