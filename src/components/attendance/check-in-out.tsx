"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { checkInAction, checkOutAction } from "@/server/actions/attendance";
import { Button } from "@/components/ui/button";

type TodayState = { checkIn: string | null; checkOut: string | null };

// Check In / Check Out widget for the signed-in employee. On success the page
// is refreshed so the status dots update.
export function CheckInOut({ today }: { today: TodayState }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const checkInTime = today.checkIn ? format(new Date(today.checkIn), "p") : null;
  const checkOutTime = today.checkOut ? format(new Date(today.checkOut), "p") : null;

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const res = (await action()) as { ok: true } | { ok: false; error: string };
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
      <div className="text-sm">
        <span className="text-muted-foreground">Today: </span>
        {checkInTime ? <span>In {checkInTime}</span> : <span>Not checked in</span>}
        {checkOutTime && <span> · Out {checkOutTime}</span>}
      </div>
      <div className="ml-auto flex gap-2">
        <Button size="sm" onClick={() => run(checkInAction)} disabled={isPending || Boolean(today.checkIn)}>
          Check In
        </Button>
        <Button size="sm" variant="outline" onClick={() => run(checkOutAction)} disabled={isPending || !today.checkIn || Boolean(today.checkOut)}>
          Check Out
        </Button>
      </div>
      {error && <p className="w-full text-sm text-destructive">{error}</p>}
    </div>
  );
}
