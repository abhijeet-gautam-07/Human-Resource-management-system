import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { UserStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { signInSchema } from "@/lib/validations/auth";
import { verifyPassword } from "./password";
import { authConfig } from "./config";

// Full Auth.js instance (Node runtime). Adds the Credentials provider, which
// needs Prisma + bcrypt, on top of the edge-safe base config.
// Import `auth`, `signIn`, `signOut` from here.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { identifier: {}, password: {} },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { identifier, password } = parsed.data;
        const id = identifier.trim();

        // Accept either a Login ID or an email address.
        const user = await db.user.findFirst({
          where: { OR: [{ email: id.toLowerCase() }, { loginId: id.toUpperCase() }] },
          include: { employee: { select: { id: true, companyId: true } } },
        });

        // Identical failure for all cases — no account enumeration.
        if (!user || user.status !== UserStatus.ACTIVE) return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          status: user.status,
          mustChangePassword: user.mustChangePassword,
          employeeId: user.employee?.id ?? null,
          companyId: user.employee?.companyId ?? null,
        };
      },
    }),
  ],
});
