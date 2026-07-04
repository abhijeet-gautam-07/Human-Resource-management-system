import type { Role, UserStatus } from "@prisma/client";
import type { DefaultSession } from "next-auth";

// Module augmentation so our custom fields are typed on the session + JWT.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      status: UserStatus;
      mustChangePassword: boolean;
      employeeId: string | null;
      companyId: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    status: UserStatus;
    mustChangePassword: boolean;
    employeeId: string | null;
    companyId: string | null;
  }
}

// The JWT interface lives in @auth/core/jwt (next-auth/jwt just re-exports it),
// and the callback `token` type references it directly — so augment the core
// module, not "next-auth/jwt", or the added fields won't be seen.
declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    status: UserStatus;
    mustChangePassword: boolean;
    employeeId: string | null;
    companyId: string | null;
  }
}
