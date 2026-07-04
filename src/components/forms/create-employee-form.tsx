"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Role } from "@prisma/client";
import { createEmployeeSchema, type CreateEmployeeInput } from "@/lib/validations/auth";
import { createEmployeeAction } from "@/server/actions/employees";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Option = { id: string; name: string };

const selectClass = cn(
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm",
  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
);

export function CreateEmployeeForm({ departments, branches }: { departments: Option[]; branches: Option[] }) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{ loginId: string; tempPassword: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: { role: Role.EMPLOYEE },
  });

  function onSubmit(values: CreateEmployeeInput) {
    setFormError(null);
    setCredentials(null);
    startTransition(async () => {
      const res = await createEmployeeAction(values);
      if (res.ok) {
        setCredentials(res.data);
        reset({ role: Role.EMPLOYEE });
      } else {
        setFormError(res.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError && <p className="text-sm text-destructive">{formError}</p>}
      {credentials && (
        <div className="rounded-md border border-green-600/30 bg-green-600/10 p-3 text-sm">
          <p className="font-medium text-green-700">Employee created. Share these credentials:</p>
          <p className="mt-1 font-mono">Login ID: {credentials.loginId}</p>
          <p className="font-mono">Temp password: {credentials.tempPassword}</p>
          <p className="mt-1 text-muted-foreground">They'll set a new password on first sign-in.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" {...register("firstName")} />
          {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" {...register("lastName")} />
          {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register("phone")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="jobTitle">Job title</Label>
          <Input id="jobTitle" {...register("jobTitle")} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="role">Role</Label>
          <select id="role" className={selectClass} {...register("role")}>
            <option value={Role.EMPLOYEE}>Employee</option>
            <option value={Role.HR}>HR</option>
          </select>
          {errors.role && <p className="text-sm text-destructive">{errors.role.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="departmentId">Department</Label>
          <select id="departmentId" className={selectClass} defaultValue="" {...register("departmentId")}>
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
          <select id="branchId" className={selectClass} defaultValue="" {...register("branchId")}>
            <option value="">— None —</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="hireDate">Join date</Label>
        <Input id="hireDate" type="date" {...register("hireDate")} />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Creating…" : "Create employee"}
      </Button>
    </form>
  );
}
