import Link from "next/link";
import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { getEmployeeProfile } from "@/server/services/employee-service";
import { toEditableProfile } from "@/lib/employee/editable-mapper";
import { ProfileTabs } from "@/components/profile/profile-tabs";

// Manager-only edit of another employee's profile (all fields; Salary is Admin-only).
export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await requireRole(Role.ADMIN, Role.HR);

  const employee = await getEmployeeProfile(id);
  if (!employee || employee.companyId !== actor.companyId) notFound();

  const [departments, branches] = actor.companyId
    ? await Promise.all([
        db.department.findMany({ where: { companyId: actor.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
        db.branch.findMany({ where: { companyId: actor.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  return (
    <div className="space-y-4">
      <Link href={`/employees/${id}`} className="text-sm text-muted-foreground hover:underline">
        ← Back to profile
      </Link>
      <ProfileTabs employeeId={employee.id} data={toEditableProfile(employee)} departments={departments} branches={branches} canEditJob showSalaryTab={actor.role === Role.ADMIN} />
    </div>
  );
}
