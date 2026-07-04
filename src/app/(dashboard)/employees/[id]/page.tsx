import Link from "next/link";
import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { requireUser, isManager } from "@/lib/auth/guards";
import { getEmployeeProfile } from "@/server/services/employee-service";
import { toProfileData } from "@/lib/employee/profile-mapper";
import { ProfileView } from "@/components/employees/profile-view";

// View-only employee profile (opened from a card). Same-company only; Salary Info
// is Admin-only per the wireframe.
export default async function EmployeeProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireUser();

  const employee = await getEmployeeProfile(id);
  if (!employee || employee.companyId !== viewer.companyId) notFound();

  const data = toProfileData(employee, viewer.role === Role.ADMIN);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link href="/employees" className="text-sm text-muted-foreground hover:underline">
          ← Back to employees
        </Link>
        {isManager(viewer.role) && (
          <Link href={`/employees/${id}/edit`} className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
            Edit
          </Link>
        )}
      </div>
      <ProfileView data={data} />
    </div>
  );
}
