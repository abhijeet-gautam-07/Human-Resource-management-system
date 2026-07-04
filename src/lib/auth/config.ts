import type { NextAuthConfig } from "next-auth";

// Edge-safe base config: NO database access or Node-only imports here, because
// this is consumed by `middleware.ts` on the Edge runtime. The Credentials
// provider (which touches Prisma/bcrypt) is added in `index.ts` for the Node
// runtime route handler. See the Auth.js "split config" pattern.
export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/sign-in",
  },
  providers: [], // real providers added in index.ts
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // On sign-in, copy custom fields onto the token.
      if (user) {
        token.id = user.id!; // authorize() always returns an id
        token.role = user.role;
        token.status = user.status;
        token.mustChangePassword = user.mustChangePassword;
        token.employeeId = user.employeeId;
        token.companyId = user.companyId;
      }
      // Allow clearing the forced-change flag after a password change without re-login.
      if (trigger === "update" && session?.mustChangePassword === false) {
        token.mustChangePassword = false;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.status = token.status;
      session.user.mustChangePassword = token.mustChangePassword;
      session.user.employeeId = token.employeeId;
      session.user.companyId = token.companyId;
      return session;
    },
  },
} satisfies NextAuthConfig;
