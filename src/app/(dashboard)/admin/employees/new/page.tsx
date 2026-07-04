import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateEmployeeForm } from "@/components/forms/create-employee-form";
import { requireRole } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";

// HR/Admin only. Middleware gates /admin, but re-check here per CLAUDE.md §5.
export default async function NewEmployeePage() {
  const actor = await requireRole(Role.ADMIN, Role.HR);

  const [departments, branches] = actor.companyId
    ? await Promise.all([
        db.department.findMany({ where: { companyId: actor.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
        db.branch.findMany({ where: { companyId: actor.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  return (
    <Card>
      <CardHeader>
        <CardTitle>New employee</CardTitle>
        <CardDescription>The system generates a Login ID and temporary password.</CardDescription>
      </CardHeader>
      <CardContent>
        <CreateEmployeeForm departments={departments} branches={branches} />
      </CardContent>
    </Card>
  );
}
