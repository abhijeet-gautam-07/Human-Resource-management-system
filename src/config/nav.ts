// Top-nav items (matches the wireframe: Employees · Attendance · Time Off).
export type NavItem = { label: string; href: string };

export const NAV_ITEMS: NavItem[] = [
  { label: "Employees", href: "/employees" },
  { label: "Attendance", href: "/attendance" },
  { label: "Time Off", href: "/time-off" },
  { label: "Payroll", href: "/payroll" },
];

/** Where users land after sign-in. */
export const HOME_PATH = "/employees";
