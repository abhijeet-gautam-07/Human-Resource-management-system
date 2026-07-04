import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";

// Server-side authorization helpers. Call these at the top of every Server
// Action / service that touches protected data — never trust the client or
// middleware alone (see CLAUDE.md §5).

export class UnauthorizedError extends Error {
  constructor() {
    super("Not authenticated");
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("Not authorized");
    this.name = "ForbiddenError";
  }
}

export type SessionUser = {
  id: string;
  role: Role;
  employeeId: string | null;
  companyId: string | null;
  email?: string | null;
};

/** Returns the current session user, or throws UnauthorizedError. */
export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user) throw new UnauthorizedError();
  return session.user as SessionUser;
}

/** Requires the user to hold one of `roles`; throws otherwise. */
export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new ForbiddenError();
  return user;
}

const MANAGER_ROLES: Role[] = [Role.ADMIN, Role.HR];

export function isManager(role: Role): boolean {
  return MANAGER_ROLES.includes(role);
}

/**
 * Ownership guard: allows managers (HR/Admin) unconditionally, otherwise the
 * user must own the target employee record. Throws ForbiddenError if neither.
 */
export async function requireSelfOrManager(employeeId: string): Promise<SessionUser> {
  const user = await requireUser();
  if (isManager(user.role)) return user;
  if (user.employeeId === employeeId) return user;
  throw new ForbiddenError();
}
