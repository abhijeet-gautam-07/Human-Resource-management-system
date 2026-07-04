"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { dateParam } from "@/lib/attendance/period";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Admin view controls: employee search + per-day navigation.
export function DayNav({ label, prev, next, query }: { label: string; prev: string; next: string; query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  function push(updates: Record<string, string>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(updates)) p.set(k, v);
    router.push(`${pathname}?${p.toString()}`);
  }

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("q") ?? "");
    push({ q: value });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form onSubmit={onSearch} className="w-full sm:w-64">
        <Input name="q" defaultValue={query} placeholder="Search employee…" />
      </form>

      <div className="ml-auto flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={() => push({ t_date: prev })} aria-label="Previous day">
          ‹
        </Button>
        <span className="min-w-[9rem] text-center text-sm">{label}</span>
        <Button variant="outline" size="sm" onClick={() => push({ t_date: next })} aria-label="Next day">
          ›
        </Button>
        <Button variant="ghost" size="sm" onClick={() => push({ t_date: dateParam(new Date()) })}>
          Today
        </Button>
      </div>
    </div>
  );
}
