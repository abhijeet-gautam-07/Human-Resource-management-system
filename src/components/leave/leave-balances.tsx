import type { BalanceView } from "@/server/services/leave-service";
import { Card, CardContent } from "@/components/ui/card";

// The "Paid Time Off — 24 Days Available" style cards from the wireframe.
function BalanceCard({ label, balance }: { label: string; balance: BalanceView }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold">
          {balance.available}
          <span className="text-sm font-normal text-muted-foreground"> / {balance.allocated} days</span>
        </p>
        <p className="text-xs text-muted-foreground">{balance.used} used</p>
      </CardContent>
    </Card>
  );
}

export function LeaveBalances({ balances }: { balances: Record<"PAID" | "SICK", BalanceView> }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <BalanceCard label="Paid Time Off" balance={balances.PAID} />
      <BalanceCard label="Sick Time Off" balance={balances.SICK} />
    </div>
  );
}
