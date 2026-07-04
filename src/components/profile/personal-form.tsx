"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EmploymentStatus } from "@prisma/client";
import { updatePersonalSchema, type UpdatePersonalInput } from "@/lib/validations/employee";
import { updatePersonalAction } from "@/server/actions/profile";
import type { PersonalValues } from "@/lib/employee/editable-mapper";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Option = { id: string; name: string };
const selectClass = cn("flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring");

export function PersonalForm({ employeeId, values, departments, branches, canEditJob }: { employeeId: string; values: PersonalValues; departments: Option[]; branches: Option[]; canEditJob: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdatePersonalInput>({
    resolver: zodResolver(updatePersonalSchema),
    defaultValues: {
      firstName: values.firstName,
      lastName: values.lastName,
      jobTitle: values.jobTitle,
      departmentId: values.departmentId,
      branchId: values.branchId,
      employmentStatus: values.employmentStatus as EmploymentStatus,
      phone: values.phone,
      address: values.address,
      profilePictureUrl: values.profilePictureUrl,
    },
  });

  function onSubmit(data: UpdatePersonalInput) {
    setStatus(null);
    startTransition(async () => {
      const res = await updatePersonalAction(employeeId, data);
      setStatus(res.ok ? { ok: true, msg: "Saved" } : { ok: false, msg: res.error });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {status && <p className={cn("text-sm", status.ok ? "text-green-600" : "text-destructive")}>{status.msg}</p>}

      {canEditJob && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" {...register("firstName")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" {...register("lastName")} />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register("phone")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="profilePictureUrl">Profile picture URL</Label>
          <Input id="profilePictureUrl" placeholder="https://…" {...register("profilePictureUrl")} />
          {errors.profilePictureUrl && <p className="text-sm text-destructive">{errors.profilePictureUrl.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Address</Label>
        <Input id="address" {...register("address")} />
      </div>

      {canEditJob && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="jobTitle">Job title</Label>
            <Input id="jobTitle" {...register("jobTitle")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="employmentStatus">Employment status</Label>
            <select id="employmentStatus" className={selectClass} {...register("employmentStatus")}>
              {Object.values(EmploymentStatus).map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="departmentId">Department</Label>
            <select id="departmentId" className={selectClass} {...register("departmentId")}>
              <option value="">— None —</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="branchId">Branch</Label>
            <select id="branchId" className={selectClass} {...register("branchId")}>
              <option value="">— None —</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
