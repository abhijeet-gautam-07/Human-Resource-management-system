// Payslip computation (pure). Amounts are prorated by payable days:
//   factor      = payableDays / totalWorkingDays  (capped at 1)
//   baseSalary  = basic (monthly)      * factor
//   allowances  = (wage - basic)       * factor
//   deductions  = PF (pfRate% of base) + professional tax
//   tax         = 0 (income-tax slabs are out of scope for now)
//   netPay      = base + allowances - deductions - tax

const round2 = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100) / 100;

export type PayrollComputeInput = {
  wageAmount: number;
  /** "Basic" component amount (monthly). Falls back to the full wage if 0. */
  basicAmount: number;
  pfRatePercent: number;
  professionalTax: number;
  totalWorkingDays: number;
  payableDays: number;
};

export type PayrollComputeResult = {
  baseSalary: number;
  allowances: number;
  deductions: number;
  tax: number;
  netPay: number;
};

export function computePayroll(i: PayrollComputeInput): PayrollComputeResult {
  const factor = i.totalWorkingDays > 0 ? Math.min(1, i.payableDays / i.totalWorkingDays) : 0;
  const basicMonthly = i.basicAmount > 0 ? i.basicAmount : i.wageAmount;
  const allowancesMonthly = Math.max(0, i.wageAmount - basicMonthly);

  const baseSalary = round2(basicMonthly * factor);
  const allowances = round2(allowancesMonthly * factor);
  const pf = round2((baseSalary * i.pfRatePercent) / 100);
  const deductions = round2(pf + i.professionalTax);
  const tax = 0;
  const netPay = round2(baseSalary + allowances - deductions - tax);

  return { baseSalary, allowances, deductions, tax, netPay };
}
