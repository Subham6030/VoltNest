import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Table({ heads, rows, empty = "Nothing here yet." }: { heads: string[]; rows: ReactNode[]; empty?: string }) {
  if (!rows.length) {
    return <div className="px-6 py-7 text-center text-muted">{empty}</div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm [&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-middle [&_tbody_tr:hover]:bg-raise [&_th]:border-b [&_th]:border-line [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-[13px] [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-muted">
        <thead>
          <tr>
            {heads.map((h, i) =>
              h.startsWith("#") ? (
                <th key={i} className="num text-right">
                  {h.slice(1)}
                </th>
              ) : (
                <th key={i}>{h}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Td({ num, className, children }: { num?: boolean; className?: string; children?: ReactNode }) {
  return <td className={cn(num && "text-right whitespace-nowrap tabular-nums", className)}>{children}</td>;
}
