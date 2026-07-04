import Link from "next/link";
import { format, startOfMonth } from "date-fns";
import { Role } from "@prisma/client";
import { requireUser } from "@/lib/auth/guards";
import { listCompanyPayroll, listEmployeePayroll } from "@/server/services/payroll-service";
import { monthToDate } from "@/lib/validations/payroll";
import { formatMoney } from "@/lib/money";
import { PayrollStatusBadge } from "@/components/payroll/status-badge";
import { PayrollStatusActions } from "@/components/payroll/status-actions";
import { GenerateControls } from "@/components/payroll/generate-controls";

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PayrollPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const isAdmin = user.role === Role.ADMIN;
  const month = str(sp.month) ?? format(new Date(), "yyyy-MM");

  if (isAdmin && user.companyId) {
    const periodStart = startOfMonth(monthToDate(month));
    const rows = await listCompanyPayroll(user.companyId, periodStart);

    return (
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Payroll</h1>
        <GenerateControls month={month} />

        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No payslips for this period yet. Generate them above.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Employee</th>
                  <th className="px-3 py-2 font-medium">Payable Days</th>
                  <th className="px-3 py-2 font-medium">Gross</th>
                  <th className="px-3 py-2 font-medium">Deductions</th>
                  <th className="px-3 py-2 font-medium">Net</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const gross = p.baseSalary.toNumber() + p.allowances.toNumber();
                  return (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="px-3 py-2">
                        <Link href={`/payroll/${p.id}`} className="hover:underline">
                          {p.employee.firstName} {p.employee.lastName}
                        </Link>
                      </td>
                      <td className="px-3 py-2 tabular-nums">{p.payableDays.toNumber()}</td>
                      <td className="px-3 py-2 tabular-nums">{formatMoney(gross, p.currency)}</td>
                      <td className="px-3 py-2 tabular-nums">{formatMoney(p.deductions.toNumber(), p.currency)}</td>
                      <td className="px-3 py-2 font-medium tabular-nums">{formatMoney(p.netPay.toNumber(), p.currency)}</td>
                      <td className="px-3 py-2">
                        <PayrollStatusBadge status={p.status} />
                      </td>
                      <td className="px-3 py-2">
                        <PayrollStatusActions id={p.id} status={p.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Employee (and HR): own payslips, read-only.
  const payslips = user.employeeId ? await listEmployeePayroll(user.employeeId) : [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Payroll</h1>
      {payslips.length === 0 ? (
        <p className="text-sm text-muted-foreground">No payslips yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Period</th>
                <th className="px-3 py-2 font-medium">Payable Days</th>
                <th className="px-3 py-2 font-medium">Net Pay</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {payslips.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="px-3 py-2">{format(p.periodStart, "MMM yyyy")}</td>
                  <td className="px-3 py-2 tabular-nums">{p.payableDays.toNumber()}</td>
                  <td className="px-3 py-2 font-medium tabular-nums">{formatMoney(p.netPay.toNumber(), p.currency)}</td>
                  <td className="px-3 py-2">
                    <PayrollStatusBadge status={p.status} />
                  </td>
                  <td className="px-3 py-2">
                    <Link href={`/payroll/${p.id}`} className="text-sm text-primary hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
