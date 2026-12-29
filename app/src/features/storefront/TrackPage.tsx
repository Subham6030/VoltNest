import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, PackageSearch } from "lucide-react";
import { date, inr } from "../../lib/format";
import { totals } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { useDb } from "../../hooks/useDb";

export function TrackPage() {
  const db = useDb();
  const navigate = useNavigate();
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");

  const recent = db.orders
    .filter((o) => o.channel === "Online store")
    .slice()
    .reverse()
    .slice(0, 5);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = ref.trim().toUpperCase();
    if (!id) return;
    const found = db.orders.find((o) => o.id.toUpperCase() === id);
    if (!found) {
      setError(`No order found with reference "${ref.trim()}". Check the reference on your invoice or confirmation.`);
      return;
    }
    setError("");
    navigate(`/order/${found.id}`);
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-12">
      <div className="mx-auto max-w-xl">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface text-accent-ink">
            <PackageSearch size={22} />
          </span>
          <h1 className="mt-4 text-[clamp(1.9rem,3.5vw,2.6rem)]">Track your order</h1>
          <p className="mt-2 text-muted">Enter the order reference from your confirmation or invoice (for example SO-1018).</p>
        </div>

        <Card className="mt-6">
          <form onSubmit={onSubmit} className="flex flex-wrap gap-2.5">
            <input
              value={ref}
              onChange={(e) => {
                setRef(e.target.value);
                if (error) setError("");
              }}
              placeholder="Order reference, e.g. SO-1018"
              aria-label="Order reference"
              aria-invalid={Boolean(error)}
              className="input min-w-[200px] flex-1"
            />
            <Button type="submit" variant="primary">
              Track order <ArrowRight size={15} />
            </Button>
          </form>
          {error && <p className="mt-3 text-sm text-bad" role="alert">{error}</p>}
          <p className="mt-3 text-xs text-muted">
            Demo data lives in this browser only. If you reset sample data, previous test orders are removed.
          </p>
        </Card>

        {recent.length > 0 && (
          <Card className="mt-5">
            <h2 className="mb-3 text-base">Recent online orders</h2>
            <div className="divide-y divide-line">
              {recent.map((o) => (
                <Link
                  key={o.id}
                  to={`/order/${o.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm text-ink no-underline hover:text-accent-ink"
                >
                  <span>
                    <b>{o.id}</b> <span className="text-muted">· {date(o.date)} · {o.customer}</span>
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span className="tabular-nums text-muted">{inr(totals(o).total)}</span>
                    <Badge>{o.status}</Badge>
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          Looking for dealer orders? They live in the{" "}
          <Link to="/portal/orders" className="font-semibold text-accent-ink">dealer portal</Link>.
        </p>
      </div>
    </div>
  );
}
