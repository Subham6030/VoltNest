import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { buttonClass } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { useDb } from "../../hooks/useDb";

const regions = ["All regions", "North", "South", "East", "West"];

export function DealersPage() {
  const db = useDb();
  const [region, setRegion] = useState("All regions");
  const list = db.dealers.filter((d) => region === "All regions" || d.region === region);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-6 max-w-2xl">
        <h1 className="text-[clamp(1.9rem,3.5vw,2.6rem)]">Find a dealer</h1>
        <p className="mt-2 text-muted">
          Sample partner network of distributors and dealers across India. They can help with sizing, installation and
          warranty service.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRegion(r)}
            className={
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
              (region === r
                ? "border-accent bg-accent font-semibold text-on-accent"
                : "border-line text-muted hover:border-accent-ink hover:text-ink")
            }
          >
            {r}
          </button>
        ))}
        <span className="ml-auto text-sm text-muted">{list.length} partners</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <Card key={d.id} className="flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[1.05rem]">{d.name}</h2>
              <span className="rounded-full border border-line px-2 py-0.5 text-xs font-semibold text-muted">{d.type}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{d.city}, {d.region} region</p>
            <div className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
              <div className="text-muted">Contact: <span className="text-ink">{d.contact}</span></div>
              <div className="flex items-center gap-1.5 text-muted">
                <Phone size={13} /> {d.phone}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg">Are you a dealer or installer?</h2>
          <p className="mt-1 text-sm text-muted">Tier pricing, credit terms and stock ordering are available in the dealer portal.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/portal" className={buttonClass("primary")}>Dealer sign in</Link>
          <Link to="/contact" className={buttonClass()}>Talk to sales</Link>
        </div>
      </Card>
    </div>
  );
}
