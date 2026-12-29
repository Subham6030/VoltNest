import type { ReactNode } from "react";

export function Kpis({ items }: { items: [ReactNode, string][] }) {
  return (
    <div className="mb-4 grid overflow-hidden rounded-xl border border-line bg-surface [grid-template-columns:repeat(auto-fit,minmax(170px,1fr))]">
      {items.map(([value, label], i) => (
        <div key={label + i} className="border-b border-line p-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
          <b className="block font-stretch-[112%] text-[1.65rem] leading-tight tabular-nums">{value}</b>
          <span className="text-[13px] text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
