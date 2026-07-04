/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

// Simple avatar: profile picture if present, otherwise initials.
export function Avatar({ src, initials, className }: { src?: string | null; initials: string; className?: string }) {
  return (
    <span className={cn("inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-medium text-muted-foreground", className)}>
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials}
    </span>
  );
}
