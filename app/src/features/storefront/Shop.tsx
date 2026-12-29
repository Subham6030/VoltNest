import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../../components/ui/Button";
import { useDb } from "../../hooks/useDb";
import { ProductCard } from "./ProductCard";

const sortLabels: Record<string, string> = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  energy: "Energy: low to high",
};

export function Shop() {
  const db = useDb();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "";
  const sort = params.get("sort") ?? "featured";

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const cats = [...new Set(db.products.map((p) => p.cat))];

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = db.products.filter((p) => {
      if (cat && p.cat !== cat) return false;
      if (!needle) return true;
      return (p.name + " " + p.sku + " " + p.cat + " " + p.use).toLowerCase().includes(needle);
    });
    return list.slice().sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "energy") return a.kwh - b.kwh;
      return 0;
    });
  }, [db.products, q, cat, sort]);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-7 max-w-2xl">
        <h1 className="text-[clamp(1.9rem,3.5vw,2.6rem)]">Battery range</h1>
        <p className="mt-2 text-muted">
          List prices before GST. Every pack ships with a GST invoice, serial number and warranty. Cycle life is a design
          rating for sample purposes.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setParam("cat", "")}
          className={cn(
            "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors",
            !cat ? "border-accent bg-accent font-semibold text-on-accent" : "border-line text-muted hover:border-accent-ink hover:text-ink",
          )}
        >
          All applications
        </button>
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setParam("cat", c)}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              cat === c ? "border-accent bg-accent font-semibold text-on-accent" : "border-line text-muted hover:border-accent-ink hover:text-ink",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setParam("q", e.target.value)}
            placeholder="Search batteries, SKUs or use case"
            aria-label="Search batteries"
            className="input pr-9 pl-9"
          />
          {q && (
            <button
              type="button"
              onClick={() => setParam("q", "")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted hover:text-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <select value={sort} onChange={(e) => setParam("sort", e.target.value === "featured" ? "" : e.target.value)} className="input w-auto min-w-[180px]" aria-label="Sort batteries">
          {Object.entries(sortLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <span className="ml-auto text-sm text-muted">
          {results.length} {results.length === 1 ? "battery" : "batteries"}
        </span>
      </div>

      {results.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <ProductCard key={p.sku} product={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
          <p className="text-muted">No batteries match those filters.</p>
          <Button className="mt-4" onClick={() => setParams({}, { replace: true })}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
