# CLAUDE.md — HRMS Engineering Conventions

Human Resource Management System. This file is the source of truth for how we
build. Read it before generating code so every prompt stays consistent.

> **Status:** Scaffolding phase. Schema, structure, and conventions are set.
> Feature code has **not** been written yet.

---

## 1. Product summary

A role-based HRMS covering: authentication with email verification, employee
profile management, attendance (check-in/out, daily/weekly views), leave &
time-off with approval workflows, and payroll (read-only for employees,
editable by Admin/HR). Two primary personas:

- **Admin / HR** — manages employees, approves leave, edits all profiles & payroll.
- **Employee** — views own profile/attendance/payroll, applies for leave.

Full requirements are in `Human Resource Management System (1).pdf`.

---

## 2. Tech stack

| Layer         | Choice                                             |
| ------------- | -------------------------------------------------- |
| Framework     | **Next.js 15** (App Router, React Server Components) |
| Language      | **TypeScript** (strict mode)                       |
| Database      | **MySQL 8.0+**                                     |
| ORM           | **Prisma**                                         |
| Auth          | **Auth.js (NextAuth v5)** — credentials + JWT sessions |
| Passwords     | **bcrypt** (cost 12)                               |
| Validation    | **Zod** (shared client + server schemas)           |
| Forms         | **React Hook Form** + `@hookform/resolvers` (zod)  |
| Styling       | **Tailwind CSS** + **shadcn/ui** (Radix primitives) |
| Icons         | **lucide-react**                                   |
| Data mutation | **Server Actions** (default) — Route Handlers only for webhooks/external APIs |
| Dates         | **date-fns**                                       |
| Testing       | **Vitest** (unit) + **Playwright** (e2e)           |
| Lint/format   | **ESLint** + **Prettier**                          |

**Why:** one cohesive full-stack TypeScript codebase, server-first data access,
end-to-end type safety from DB (Prisma) through validation (Zod) to UI.

---

## 3. Folder structure

```
hms/
├── prisma/
│   ├── schema.prisma        # DB schema (single source of truth)
│   ├── seed.ts              # Dev seed data
│   └── migrations/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── (auth)/          # Public: sign-in, sign-up, forgot/reset-password
│   │   ├── change-password/ # Forced temp-password change (authed, outside groups)
│   │   ├── (dashboard)/     # Authenticated app shell
│   │   │   ├── dashboard/   # Employee + role-aware landing
│   │   │   ├── profile/
│   │   │   ├── attendance/
│   │   │   ├── leave/
│   │   │   ├── payroll/
│   │   │   └── admin/       # Admin/HR-only: employees, leave-approvals, payroll
│   │   ├── api/             # Route Handlers (auth callback, webhooks only)
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/              # shadcn/ui primitives (generated — do not hand-edit)
│   │   ├── forms/           # Composed form components
│   │   ├── layout/          # Sidebar, header, nav
│   │   └── shared/          # Cross-feature presentational components
│   ├── server/
│   │   ├── actions/         # Server Actions, grouped by domain (attendance.ts, leave.ts…)
│   │   └── services/        # Business logic, reused by actions (pure, testable)
│   ├── lib/
│   │   ├── auth/            # Auth.js config, session helpers, role guards
│   │   ├── validations/     # Zod schemas, grouped by domain
│   │   ├── db.ts            # Prisma client singleton
│   │   └── utils.ts         # cn() + generic helpers
│   ├── hooks/               # Client React hooks
│   ├── types/               # Shared TS types / enums re-exports
│   └── config/             # App constants, nav config, role matrix
├── public/
├── CLAUDE.md
└── .env.example
```

Colocate route-specific components under the route folder (`app/leave/_components/`).
Promote to `src/components/shared/` only when reused across features.

---

## 4. Naming conventions

- **Files/dirs:** `kebab-case` (`leave-request-form.tsx`, `verify-email/`).
- **React components:** `PascalCase` file exporting `PascalCase` component.
- **Variables/functions:** `camelCase`. **Booleans:** `is/has/can/should` prefix.
- **Types/interfaces/enums:** `PascalCase`. No `I` prefix on interfaces.
- **Constants:** `SCREAMING_SNAKE_CASE`.
- **Server Actions:** verb-first `camelCase` (`createLeaveRequest`, `approveLeave`).
- **Zod schemas:** `camelCase` with `Schema` suffix (`leaveRequestSchema`).
- **DB:** models `PascalCase` singular; tables mapped to `snake_case` plural via
  `@@map`; columns `camelCase` in Prisma; enums `SCREAMING_SNAKE_CASE` values.
- **IDs:** `cuid()` strings. **Money:** `Decimal(12,2)`, never `Float`.
- **MySQL note:** free-text / URL columns use `@db.Text` (MySQL's default
  `VARCHAR(191)` is too short); indexed strings stay within the 191-char limit.

---

## 5. Auth approach

- **Auth.js (NextAuth v5)** with the **Credentials** provider; **JWT** session
  strategy (no DB session table). `role`, `status`, `mustChangePassword`,
  `employeeId`, and `companyId` are embedded in the token.
- Passwords hashed with **bcrypt (cost 12)**. Never log or return `passwordHash`.
- **Company sign-up (public).** `/sign-up` registers a **Company** (name + logo)
  and its first **Admin**, who sets their own password, then is signed in.
- **Employee onboarding (matches the wireframe).** HR/Admin creates an employee at
  `/admin/employees/new`; the system **auto-generates the Login ID** and a
  **temporary password**, and sets `mustChangePassword=true`. Credentials are shown
  to the admin once and emailed (dev stub). The employee signs in and is forced to
  `/change-password` before using the app.
- **Login ID format** (`lib/employee/login-id.ts`): `[company initials][first 2 of
  first name][first 2 of last name][join year][4-digit serial]`, uppercased —
  e.g. `ACJODO20200009`. Serial is per-company, per-join-year.
- **Sign-in** accepts a **Login ID or email** + password (field `identifier`).
- **Password reset** uses single-use, expiring `PASSWORD_RESET` tokens in
  `verification_tokens`. Emails go through `lib/email/` (dev **console stub**).
- Login is allowed only for `ACTIVE` users; `middleware.ts` forces the
  temp-password change before any other route.
- **Password rules:** min 8 chars, ≥1 letter and ≥1 number (enforced in
  `passwordSchema`, client + server).
- **Authorization** is role-based (`ADMIN`, `HR`, `EMPLOYEE`):
  - Route protection in `middleware.ts` (redirect unauthenticated → `/sign-in`).
  - `/admin/**` requires `ADMIN` or `HR`.
  - **Every** Server Action re-checks the session and role via `lib/auth` guards
    (`requireUser()`, `requireRole()`) — never trust the client.
  - Ownership rule: employees may only read/write their **own** records; HR/Admin
    may act across all. Enforce in the service layer, not the UI.

---

## 6. Styling approach

- **Tailwind CSS** utility-first; **shadcn/ui** for primitives (Button, Dialog,
  Table, Calendar, etc.). Add components via the shadcn CLI into `components/ui/`.
- **Design tokens** live as CSS variables in `globals.css` (shadcn theme:
  `--primary`, `--muted`, …). Reference tokens, not raw hex, in components.
- Compose conditional classes with `cn()` (clsx + tailwind-merge) from `lib/utils`.
- **Mobile-first** responsive; dark mode via the `class` strategy.
- No inline `style={}` except for truly dynamic values (e.g. computed chart sizes).
- Keep variants in the component (via `cva`) rather than scattering conditionals.

---

## 7. Data & validation rules

- **Zod schemas in `lib/validations/` are the single validation source**, shared
  by the form (client) and the Server Action (server). Always re-validate on the server.
- Server Actions: `validate → authorize → service call → revalidatePath/redirect`.
  Return a typed `{ ok: true, data } | { ok: false, error }` result; don't throw to the UI.
- All business logic lives in `server/services/` (framework-agnostic functions
  that use the `db` singleton) so it's unit-testable without HTTP. Actions are thin
  wrappers: `validate → authorize → service call → revalidate`. Services assume the
  caller already authorized; they do not read the session.
- Read data in **Server Components** via services; avoid client-side fetching
  unless interactivity requires it.
- Use the Prisma client **singleton** from `lib/db.ts` — never `new PrismaClient()` inline.
- Derived money/time values (`netPay`, `workHours`) are computed in services and
  **stored**, not recomputed ad-hoc in the UI.

---

## 8. Domain enums (see `prisma/schema.prisma`)

- `Role`: ADMIN · HR · EMPLOYEE
- `EmploymentStatus`: ACTIVE · ON_LEAVE · SUSPENDED · TERMINATED
- `AttendanceStatus`: PRESENT · ABSENT · HALF_DAY · LEAVE
- `LeaveType`: PAID · SICK · UNPAID
- `LeaveStatus`: PENDING · APPROVED · REJECTED
- `PayrollStatus`: DRAFT · PROCESSED · PAID

---

## 9. Git & workflow

- Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`).
- One migration per schema change: `prisma migrate dev --name <change>`.
- Run `lint`, `typecheck`, and tests before committing.
- Never commit `.env`. Keep `.env.example` in sync with required vars.
