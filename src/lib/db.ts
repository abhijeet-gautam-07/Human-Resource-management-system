import { PrismaClient } from "@prisma/client";

// Prisma client singleton. Reused across hot reloads in dev to avoid exhausting
// the connection pool. Always import `db` from here — never `new PrismaClient()`.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
