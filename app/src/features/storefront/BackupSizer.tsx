import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { addToCart } from "../../lib/cart";
import { inr } from "../../lib/format";
import { available } from "../../lib/store";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";
import { useStoreUI } from "./StoreContext";

const defaultLoads: [string, number, number][] = [
  ["LED lights", 9, 6],
  ["Ceiling fans", 50, 3],
  ["Wi-Fi router", 12, 1],
  ["Television", 90, 1],
  ["Laptops", 60, 1],
  ["Refrigerator", 150, 0],
  ["Desktop PC", 200, 0],
  ["Water pump (0.5 HP)", 375, 0],
];

export function BackupSizer() {
  const db = useDb();
  const toast = useToast();
  const { openCart } = useStoreUI();
  const [qty, setQty] = useState<number[]>(defaultLoads.map((l) => l[2]));
  const [hours, setHours] = useState(4);

  const step = (i: number, delta: number) =>
    setQty((q) => q.map((v, idx) => (idx === i ? Math.max(0, Math.min(20, v + delta)) : v)));

  const calc = useMemo(() => {
    const watts = defaultLoads.reduce((s, l, i) => s + l[1] * qty[i], 0);
    const need = (watts * hours) / 1000 / 0.81;
    return { watts, need };
  }, [qty, hours]);

  const options = db.products
    .filter((p) => p.cat === "Home backup" || p.cat === "Solar storage")
    .slice()
    .sort((a, b) => a.kwh - b.kwh);
  const single = options.find((p) => p.kwh >= calc.need);
  const pack = single ?? options[options.length - 1];
  const units = Math.max(1, Math.ceil(calc.need / pack.kwh));
  const used = calc.watts ? calc.need / (pack.kwh * units) : 0;
  const free = available(pack.sku);

  const addSetup = () => {
    addToCart(pack.sku, units);
    toast(`${units} × ${pack.name} added to cart`);
    openCart();
  };

  return (
    <Card className="shadow-[0_20px_60px_-30px_rgba(0,0,0,0.7)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg">Size your home backup</h2>
        <span className="text-xs text-muted">Runs on sample load data</span>
      </div>

      <div className="grid gap-x-5 gap-y-2 sm:grid-cols-2">
        {defaultLoads.map(([name, watts], i) => (
          <div key={name} className="flex items-center justify-between gap-2 text-sm">
            <span>
              {name} <span className="text-xs text-muted">{watts} W</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => step(i, -1)}
                aria-label={`Fewer: ${name}`}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-line bg-bg hover:border-accent-ink"
              >
                <Minus size={13} />
              </button>
              <output className="w-6 text-center font-bold tabular-nums" aria-live="polite">
                {qty[i]}
              </output>
              <button
                type="button"
                onClick={() => step(i, 1)}
                aria-label={`More: ${name}`}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-line bg-bg hover:border-accent-ink"
              >
                <Plus size={13} />
              </button>
            </span>
          </div>
        ))}
      </div>

      <label className="mt-4 block text-sm">
        <span className="flex justify-between">
          <span className="text-muted">Backup needed</span>
          <b>
            {hours} {hours === 1 ? "hour" : "hours"}
          </b>
        </span>
        <input
          type="range"
          min={1}
          max={12}
          value={hours}
          onChange={(e) => setHours(+e.target.value)}
          className="mt-1 w-full accent-accent"
          aria-label="Backup hours needed"
        />
      </label>

      <div className="relative mt-4 mr-2 rounded-lg border-2 border-muted p-1.5 after:absolute after:top-[35%] after:-right-[9px] after:h-[30%] after:w-[5px] after:rounded-r-sm after:bg-muted">
        <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">
          {Array.from({ length: 16 }, (_, i) => {
            const fill = Math.max(0, Math.min(1, used * 16 - i));
            return (
              <span key={i} className="relative h-8 overflow-hidden rounded-[3px] bg-raise sm:h-12">
                <span
                  className="absolute inset-x-0 bottom-0 bg-accent transition-[height] duration-300"
                  style={{ height: `${fill * 100}%` }}
                />
              </span>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="mt-3">
        {calc.watts > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-raise/60 p-3">
              <div>
                <b className="text-lg font-stretch-[115%]">
                  {units} × {pack.name}
                </b>
                <div className="text-xs text-muted">
                  {calc.watts} W load needs {calc.need.toFixed(1)} kWh; this gives {(pack.kwh * units).toFixed(1)} kWh.
                  Inverter of at least {((calc.watts * 1.25) / 1000).toFixed(1)} kW.
                </div>
                <div className="mt-1 text-xs text-muted">
                  Setup price <b className="text-ink">{inr(pack.price * units)}</b> + GST · {free >= units ? "available" : "limited stock"}
                </div>
              </div>
              <Button variant="primary" onClick={addSetup}>
                <ShoppingCart size={15} /> Buy this setup
              </Button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>Estimate only. An installer should confirm wiring, inverter and surge loads.</span>
              <Link
                to={`/contact?sku=${pack.sku}&qty=${units}`}
                className="font-semibold text-accent-ink"
              >
                Request a quote instead
              </Link>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">Add at least one appliance to see a recommendation.</p>
        )}
      </div>

      <div className="mt-4 border-t border-line pt-3 text-xs text-muted">
        Recommended from <span className="text-ink">{db.products.filter((p) => p.cat === "Home backup" || p.cat === "Solar storage").length}</span> home
        and solar packs. <Link to={`/shop/${pack.slug}`} className="font-semibold text-accent-ink">View pack details</Link>
      </div>
    </Card>
  );
}
