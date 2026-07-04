"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { approveLeaveAction, rejectLeaveAction } from "@/server/actions/leave";
import { Button } from "@/components/ui/button";

// Approve / Reject buttons for a pending request (HR/Admin).
export function ReviewActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: (id: string) => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const res = (await action(requestId)) as { ok: true } | { ok: false; error: string };
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <Button size="sm" onClick={() => run(approveLeaveAction)} disabled={isPending} className="bg-green-600 hover:bg-green-700">
        Approve
      </Button>
      <Button size="sm" variant="destructive" onClick={() => run(rejectLeaveAction)} disabled={isPending}>
        Reject
      </Button>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
