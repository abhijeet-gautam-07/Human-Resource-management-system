# HRMS — Human Resource Management System

Role-based HR platform: authentication, employee profiles, attendance, leave &
time-off approvals, and payroll. Requirements: `Human Resource Management System (1).pdf`.

## Stack

Next.js 15 (App Router) · TypeScript · MySQL · Prisma · Auth.js (NextAuth v5) ·
Tailwind CSS + shadcn/ui · Zod + React Hook Form. See [CLAUDE.md](./CLAUDE.md) for
conventions.

## Getting started

```bash
npm install
cp .env.example .env        # then fill in DATABASE_URL, AUTH_SECRET, ...
npm run db:migrate          # create the database schema
npm run db:seed             # optional: demo data
npm run dev                 # http://localhost:3000
```

## Scripts

| Script              | Purpose                        |
| ------------------- | ------------------------------ |
| `npm run dev`       | Start the dev server           |
| `npm run build`     | Production build               |
| `npm run typecheck` | `tsc --noEmit`                 |
| `npm run lint`      | ESLint                         |
| `npm run test`      | Vitest unit tests              |
| `npm run test:e2e`  | Playwright e2e tests           |
| `npm run db:migrate`| Prisma migrate (dev)           |
| `npm run db:studio` | Prisma Studio                  |

## Status

Scaffolding phase — schema, folder structure, and conventions are in place.
Feature implementation has not started.
