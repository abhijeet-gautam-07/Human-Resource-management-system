// Salary component auto-calculation (pure, shared by the client preview and the
// server write). Amounts derive from the wage per the wireframe's rules:
//   FIXED_AMOUNT           -> amount = rate
//   PERCENTAGE of WAGE     -> amount = wage * rate/100
//   PERCENTAGE of BASIC    -> amount = <Basic component amount> * rate/100
// The "Basic" component is the one named "basic" (case-insensitive).

export type ComputationType = "FIXED_AMOUNT" | "PERCENTAGE";
export type ComponentBase = "WAGE" | "BASIC";

export type ComponentInput = {
  name: string;
  computationType: ComputationType;
  base: ComponentBase | null;
  rate: number;
};

export type ComputedComponent = ComponentInput & { amount: number };

const round2 = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100) / 100;

export function computeComponents(wageAmount: number, components: ComponentInput[]): ComputedComponent[] {
  // Pass 1: fixed amounts and wage-based percentages.
  const pass1 = components.map((c) => {
    if (c.computationType === "FIXED_AMOUNT") return { ...c, amount: round2(c.rate) };
    if (c.base === "WAGE") return { ...c, amount: round2((wageAmount * c.rate) / 100) };
    return { ...c, amount: Number.NaN }; // BASIC-based resolved in pass 2
  });

  const basic = pass1.find((c) => c.name.trim().toLowerCase() === "basic");
  const basicAmount = basic && Number.isFinite(basic.amount) ? basic.amount : 0;

  // Pass 2: basic-based percentages.
  return pass1.map((c) => (Number.isNaN(c.amount) ? { ...c, amount: round2((basicAmount * c.rate) / 100) } : c));
}

export function totalComponents(computed: ComputedComponent[]): number {
  return round2(computed.reduce((sum, c) => sum + c.amount, 0));
}
