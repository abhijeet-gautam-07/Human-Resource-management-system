export type AttendanceRow = {
  id: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number | null;
  extraHours: number;
};

const hrs = (n: number | null) => (n == null ? "—" : `${n.toFixed(2)} h`);

// Personal attendance list: Date | Check In | Check Out | Work Hours | Extra Hours.
export function AttendanceTable({ rows }: { rows: AttendanceRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">No attendance records for this period.</p>;

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <th className="px-3 py-2 font-medium">Date</th>
            <th className="px-3 py-2 font-medium">Check In</th>
            <th className="px-3 py-2 font-medium">Check Out</th>
            <th className="px-3 py-2 font-medium">Work Hours</th>
            <th className="px-3 py-2 font-medium">Extra Hours</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b last:border-0">
              <td className="px-3 py-2">{r.date}</td>
              <td className="px-3 py-2">{r.checkIn ?? "—"}</td>
              <td className="px-3 py-2">{r.checkOut ?? "—"}</td>
              <td className="px-3 py-2 tabular-nums">{hrs(r.workHours)}</td>
              <td className="px-3 py-2 tabular-nums">{hrs(r.extraHours)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
