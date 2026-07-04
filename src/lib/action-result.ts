import { ZodError } from "zod";
import { AppError } from "@/lib/errors";
import { ForbiddenError, UnauthorizedError } from "@/lib/auth/guards";

// Standard Server Action return shape (see CLAUDE.md §7). Actions never throw
// to the UI — they map errors to a typed result.
export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(error: string): ActionResult<never> {
  return { ok: false, error };
}

/** Map a thrown error to a user-safe ActionResult. Re-throw redirect signals. */
export function toActionError(e: unknown): ActionResult<never> {
  // Next.js redirect()/notfound() throw control-flow errors that MUST propagate.
  if (e && typeof e === "object" && "digest" in e && typeof (e as { digest: unknown }).digest === "string" && (e as { digest: string }).digest.startsWith("NEXT_")) {
    throw e;
  }
  if (e instanceof ZodError) {
    return fail(e.issues[0]?.message ?? "Invalid input");
  }
  if (e instanceof UnauthorizedError) return fail("Please sign in to continue");
  if (e instanceof ForbiddenError) return fail("You don't have permission to do that");
  if (e instanceof AppError) return fail(e.message);

  console.error("Unhandled action error:", e);
  return fail("Something went wrong. Please try again.");
}
