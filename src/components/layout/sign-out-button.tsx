import { signOutAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";

// Server-action form button — no client JS needed for logout.
export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <Button type="submit" variant="outline" size="sm">
        Sign out
      </Button>
    </form>
  );
}
