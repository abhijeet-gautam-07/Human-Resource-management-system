import { LeaveStatus } from "@prisma/client";
import { LeaveStatusBadge } from "@/components/leave/status-badge";
import { ReviewActions } from "@/components/leave/review-actions";

export type RequestRow = {
  id: string;
  employeeName: string | null;
  leaveTypeLabel: string;
  start: string;
  end: string;
  duration: number;
  status: LeaveStatus;
  attachmentUrl: string | null;
};

// Requests table. Shows the employee column for the admin view, and inline
// Approve/Reject for pending rows when the viewer can review.
export function RequestsTable({ rows, showEmployee, canReview }: { rows: RequestRow[]; showEmployee: boolean; canReview: boolean }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">No time-off requests.</p>;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            {showEmployee && <th className="px-3 py-2 font-medium">Name</th>}
            <th className="px-3 py-2 font-medium">Start</th>
            <th className="px-3 py-2 font-medium">End</th>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Days</th>
            <th className="px-3 py-2 font-medium">Status</th>
            {canReview && <th className="px-3 py-2" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b last:border-0">
              {showEmployee && <td className="px-3 py-2">{r.employeeName ?? "—"}</td>}
              <td className="px-3 py-2">{r.start}</td>
              <td className="px-3 py-2">{r.end}</td>
              <td className="px-3 py-2">
                {r.leaveTypeLabel}
                {r.attachmentUrl && (
                  <a href={r.attachmentUrl} target="_blank" rel="noreferrer" className="ml-2 text-xs text-primary hover:underline">
                    attachment
                  </a>
                )}
              </td>
              <td className="px-3 py-2 tabular-nums">{r.duration}</td>
              <td className="px-3 py-2">
                <LeaveStatusBadge status={r.status} />
              </td>
              {canReview && <td className="px-3 py-2">{r.status === LeaveStatus.PENDING ? <ReviewActions requestId={r.id} /> : null}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
