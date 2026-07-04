import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Role } from "@prisma/client";
import { requireUser } from "@/lib/auth/guards";
import { getPayrollById } from "@/server/services/payroll-service";
import { formatMoney } from "@/lib/money";
import { PayrollStatusBadge } from "@/components/payroll/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-semibold tabular-nums" : "tabular-nums"}>{value}</span>
    </div>
  );
}

// Read-only payslip. Owner employee or an admin in the same company can view.
export default async function PayslipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();

  const p = await getPayrollById(id);
  if (!p) notFound();

  const isAdmin = user.role === Role.ADMIN && p.employee.companyId === user.companyId;
  const isOwner = p.employee.id === user.employeeId;
  if (!isAdmin && !isOwner) notFound();

  const c = p.currency;
  const gross = p.baseSalary.toNumber() + p.allowances.toNumber();

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href="/payroll" className="text-sm text-muted-foreground hover:underline">
        ← Back to payroll
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              {p.employee.firstName} {p.employee.lastName} · {format(p.periodStart, "MMMM yyyy")}
            </CardTitle>
            <PayrollStatusBadge status={p.status} />
          </div>
        </CardHeader>
        <CardContent>
          <Row label="Pay period" value={`${format(p.periodStart, "dd MMM")} – ${format(p.periodEnd, "dd MMM yyyy")}`} />
          <Row label="Payable days" value={String(p.payableDays.toNumber())} />
          <div className="my-2 border-t" />
          <Row label="Base salary" value={formatMoney(p.baseSalary.toNumber(), c)} />
          <Row label="Allowances" value={formatMoney(p.allowances.toNumber(), c)} />
          <Row label="Gross" value={formatMoney(gross, c)} strong />
          <div className="my-2 border-t" />
          <Row label="Deductions (PF + prof. tax)" value={`- ${formatMoney(p.deductions.toNumber(), c)}`} />
          <Row label="Tax" value={`- ${formatMoney(p.tax.toNumber(), c)}`} />
          <div className="my-2 border-t" />
          <Row label="Net pay" value={formatMoney(p.netPay.toNumber(), c)} strong />
          {p.payDate && <Row label="Paid on" value={format(p.payDate, "dd MMM yyyy")} />}
        </CardContent>
      </Card>
    </div>
  );
}
