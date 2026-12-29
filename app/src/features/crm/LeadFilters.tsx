import { Search } from "lucide-react";
import type { Rep } from "../../lib/types";

export function LeadFilters({
  q,
  setQ,
  repFilter,
  setRepFilter,
  reps,
}: {
  q: string;
  setQ: (v: string) => void;
  repFilter: string;
  setRepFilter: (v: string) => void;
  reps: Rep[];
}) {
  return (
    <div className="mb-3 flex flex-wrap gap-2.5">
      <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
        <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search company, contact, city"
          aria-label="Search leads"
          className="input pl-9"
        />
      </div>
      <select value={repFilter} onChange={(e) => setRepFilter(e.target.value)} aria-label="Sales rep" className="input w-auto min-w-[160px]">
        <option value="">All reps</option>
        {reps.map((r) => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>
    </div>
  );
}
