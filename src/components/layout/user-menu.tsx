"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/shared/avatar";
import { StatusDot } from "@/components/employees/status-dot";
import { signOutAction } from "@/server/actions/auth";
import type { Presence } from "@/lib/attendance/status";

// Avatar dropdown: My Profile / Log Out (per the wireframe).
export function UserMenu({ initials, profilePictureUrl, presence }: { initials: string; profilePictureUrl: string | null; presence: Presence }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className="relative rounded-full" aria-haspopup="menu" aria-expanded={open}>
        <Avatar src={profilePictureUrl} initials={initials} className="size-9" />
        <StatusDot presence={presence} className="absolute -bottom-0.5 -right-0.5" />
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-md border bg-background shadow-md" role="menu">
          <Link href="/profile" className="block px-3 py-2 text-sm hover:bg-muted" role="menuitem" onClick={() => setOpen(false)}>
            My Profile
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="block w-full px-3 py-2 text-left text-sm hover:bg-muted" role="menuitem">
              Log Out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
