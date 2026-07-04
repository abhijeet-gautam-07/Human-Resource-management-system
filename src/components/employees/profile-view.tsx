import { format } from "date-fns";
import { Avatar } from "@/components/shared/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Read-only profile shown when opening an employee from the grid ("view-only,
// non-editable mode" per the wireframe). Editing lives in the Profile module.

export type SalaryComponentView = { name: string; computationType: string; base: string | null; rate: number; amount: number };
export type ProfileData = {
  fullName: string;
  initials: string;
  profilePictureUrl: string | null;
  jobTitle: string | null;
  loginId: string | null;
  email: string;
  phone: string | null;
  address: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  nationality: string | null;
  maritalStatus: string | null;
  department: string | null;
  branch: string | null;
  hireDate: string | null;
  employmentStatus: string;
  managerName: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankIfsc: string | null;
  /** Only populated for admins (Salary Info is Admin-only). */
  salary: {
    currency: string;
    wageType: string;
    wageAmount: number;
    workingDaysPerWeek: number;
    pfRatePercent: number;
    professionalTax: number;
    components: SalaryComponentView[];
  } | null;
};

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value || "—"}</dd>
    </div>
  );
}

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function ProfileView({ data }: { data: ProfileData }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar src={data.profilePictureUrl} initials={data.initials} className="size-16" />
        <div>
          <h1 className="text-xl font-semibold">{data.fullName}</h1>
          <p className="text-sm text-muted-foreground">{data.jobTitle ?? "—"}</p>
          {data.loginId && <p className="text-xs text-muted-foreground">Login ID: {data.loginId}</p>}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Email" value={data.email} />
            <Field label="Phone" value={data.phone} />
            <Field label="Address" value={data.address} />
            <Field label="Gender" value={data.gender} />
            <Field label="Date of birth" value={data.dateOfBirth} />
            <Field label="Nationality" value={data.nationality} />
            <Field label="Marital status" value={data.maritalStatus} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Job</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Department" value={data.department} />
            <Field label="Branch" value={data.branch} />
            <Field label="Manager" value={data.managerName} />
            <Field label="Join date" value={data.hireDate} />
            <Field label="Status" value={data.employmentStatus} />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bank details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Bank" value={data.bankName} />
            <Field label="Account number" value={data.bankAccountNumber} />
            <Field label="IFSC" value={data.bankIfsc} />
          </dl>
        </CardContent>
      </Card>

      {data.salary && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Salary Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label="Wage type" value={data.salary.wageType} />
              <Field label="Wage" value={money(data.salary.wageAmount, data.salary.currency)} />
              <Field label="Working days/week" value={data.salary.workingDaysPerWeek} />
              <Field label="PF rate" value={`${data.salary.pfRatePercent}%`} />
              <Field label="Professional tax" value={money(data.salary.professionalTax, data.salary.currency)} />
            </dl>

            {data.salary.components.length > 0 && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2 font-medium">Component</th>
                    <th className="py-2 font-medium">Basis</th>
                    <th className="py-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.salary.components.map((c, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2">{c.name}</td>
                      <td className="py-2 text-muted-foreground">{c.computationType === "PERCENTAGE" ? `${c.rate}% of ${c.base ?? "WAGE"}` : "Fixed"}</td>
                      <td className="py-2 text-right">{money(c.amount, data.salary!.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
