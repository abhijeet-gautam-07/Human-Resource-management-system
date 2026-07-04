"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { certificationSchema, type CertificationInput } from "@/lib/validations/employee";
import { addCertificationAction, deleteCertificationAction } from "@/server/actions/profile";
import type { CertificationView } from "@/lib/employee/editable-mapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Certifications({ employeeId, certifications }: { employeeId: string; certifications: CertificationView[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CertificationInput>({ resolver: zodResolver(certificationSchema) });

  function onAdd(data: CertificationInput) {
    setError(null);
    startTransition(async () => {
      const res = await addCertificationAction(employeeId, data);
      if (res.ok) {
        reset({ name: "", issuer: "" });
        router.refresh();
      } else setError(res.error);
    });
  }

  function onDelete(id: string) {
    startTransition(async () => {
      const res = await deleteCertificationAction(employeeId, id);
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Certifications</h3>

      {certifications.length > 0 ? (
        <ul className="divide-y rounded-md border">
          {certifications.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span>
                {c.name}
                {c.issuer && <span className="text-muted-foreground"> · {c.issuer}</span>}
                {c.issueDate && <span className="text-muted-foreground"> · {c.issueDate}</span>}
              </span>
              <button type="button" onClick={() => onDelete(c.id)} disabled={isPending} className="text-xs text-destructive hover:underline">
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No certifications added.</p>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <form onSubmit={handleSubmit(onAdd)} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="cert-name">Name</Label>
          <Input id="cert-name" {...register("name")} />
          {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cert-issuer">Issuer</Label>
          <Input id="cert-issuer" {...register("issuer")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cert-date">Issued</Label>
          <Input id="cert-date" type="date" {...register("issueDate")} />
        </div>
        <Button type="submit" variant="outline" disabled={isPending}>
          Add
        </Button>
      </form>
    </div>
  );
}
