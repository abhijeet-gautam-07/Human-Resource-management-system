"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, HOME_PATH } from "@/config/nav";
import { UserMenu } from "@/components/layout/user-menu";
import type { Presence } from "@/lib/attendance/status";

type Props = {
  companyName: string;
  companyLogoUrl: string | null;
  userInitials: string;
  userProfilePictureUrl: string | null;
  presence: Presence;
};

export function TopNav({ companyName, companyLogoUrl, userInitials, userProfilePictureUrl, presence }: Props) {
  const pathname = usePathname();

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href={HOME_PATH} className="flex items-center gap-2 font-semibold">
          {companyLogoUrl ? <img src={companyLogoUrl} alt="" className="size-7 rounded" /> : <span className="grid size-7 place-items-center rounded bg-primary text-xs text-primary-foreground">{companyName.charAt(0)}</span>}
          <span className="hidden sm:inline">{companyName}</span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} className={cn("rounded-md px-3 py-1.5 text-sm transition-colors", active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto">
          <UserMenu initials={userInitials} profilePictureUrl={userProfilePictureUrl} presence={presence} />
        </div>
      </div>
    </header>
  );
}
