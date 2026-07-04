import { Role } from "@prisma/client";
import { requireUser, isManager } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { getEmployeeProfile } from "@/server/services/employee-service";
import { toEditableProfile } from "@/lib/employee/editable-mapper";
import { ProfileTabs } from "@/components/profile/profile-tabs";

// "My Profile" (avatar dropdown) — own profile in editable form view.
export default async function MyProfilePage() {
  const user = await requireUser();
  if (!user.employeeId) {
    return <p className="text-sm text-muted-foreground">No employee profile linked to your account.</p>;
  }

  const employee = await getEmployeeProfile(user.employeeId);
  if (!employee) return <p className="text-sm text-muted-foreground">Profile not found.</p>;

  const canEditJob = isManager(user.role);
  const [departments, branches] = canEditJob && user.companyId
    ? await Promise.all([
        db.department.findMany({ where: { companyId: user.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
        db.branch.findMany({ where: { companyId: user.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
      ])
    : [[], []];

  return <ProfileTabs employeeId={employee.id} data={toEditableProfile(employee)} departments={departments} branches={branches} canEditJob={canEditJob} showSalaryTab={user.role === Role.ADMIN} />;
}
