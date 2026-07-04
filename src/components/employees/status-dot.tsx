import { cn } from "@/lib/utils";
import { PRESENCE_META, type Presence } from "@/lib/attendance/status";

// Colored presence indicator shown on employee cards / the avatar.
export function StatusDot({ presence, className }: { presence: Presence; className?: string }) {
  const meta = PRESENCE_META[presence];
  return <span className={cn("inline-block size-3 rounded-full ring-2 ring-background", meta.dotClass, className)} title={meta.label} aria-label={meta.label} />;
}
