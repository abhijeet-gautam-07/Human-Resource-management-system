"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RANGES, dateParam, type Range } from "@/lib/attendance/period";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Personal view controls: Day / Week / Month toggle + period navigation.
export function PeriodNav({ range, label, prev, next }: { range: Range; label: string; prev: string; next: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  function push(updates: Record<string, string>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(updates)) p.set(k, v);
    router.push(`${pathname}?${p.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-md border p-0.5">
        {RANGES.map((r) => (
          <button key={r.key} type="button" onClick={() => push({ p_range: r.key })} className={cn("rounded px-3 py-1 text-sm transition-colors", range === r.key ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {r.label}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={() => push({ p_date: prev })} aria-label="Previous">
          ‹
        </Button>
        <span className="min-w-[10rem] text-center text-sm">{label}</span>
        <Button variant="outline" size="sm" onClick={() => push({ p_date: next })} aria-label="Next">
          ›
        </Button>
        <Button variant="ghost" size="sm" onClick={() => push({ p_date: dateParam(new Date()) })}>
          Today
        </Button>
      </div>
    </div>
  );
}
