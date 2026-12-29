import { inr } from "../../lib/format";

export function Bars({ data, label }: { data: { label: string; value: number }[]; label: string }) {
  const W = 600;
  const H = 220;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = W / Math.max(1, data.length);
  return (
    <svg className="block h-auto w-full" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <line x1="0" x2={W} y1="190" y2="190" className="stroke-line" />
      {data.map((d, i) => {
        const h = (d.value / max) * 160;
        const cx = i * step + step / 2;
        return (
          <g key={d.label + i}>
            <rect
              x={i * step + step * 0.2}
              y={190 - h}
              width={step * 0.6}
              height={h}
              rx="3"
              className="fill-accent"
            >
              <title>
                {d.label}: {inr(d.value)}
              </title>
            </rect>
            <text x={cx} y={183 - h} textAnchor="middle" className="fill-muted text-[11px]">
              {shortLabel(d.value)}
            </text>
            <text x={cx} y={208} textAnchor="middle" className="fill-muted text-[11px]">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function shortLabel(n: number) {
  return n >= 1e7 ? "₹" + (n / 1e7).toFixed(2) + " Cr" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(1) + " L" : inr(n);
}

export function HBars({ items, fmt }: { items: [string, number][]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...items.map((i) => i[1]));
  const format = fmt ?? shortLabel;
  if (!items.length) return <p className="text-sm text-muted">No data yet.</p>;
  return (
    <div>
      {items.map(([label, value]) => (
        <div key={label} className="my-2 grid grid-cols-[minmax(90px,150px)_1fr_auto] items-center gap-2.5 text-[13px]">
          <span className="truncate">{label}</span>
          <span className="h-2.5 overflow-hidden rounded-sm bg-raise">
            <i className="block h-full bg-accent" style={{ width: `${(value / max) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums">{format(value)}</span>
        </div>
      ))}
    </div>
  );
}
