import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BatteryCharging,
  Bike,
  Factory,
  Home as HomeIcon,
  MapPin,
  Package,
  RadioTower,
  ShieldCheck,
  Sun,
  Truck,
  Zap,
} from "lucide-react";
import { config } from "../../lib/config";
import { inr } from "../../lib/format";
import { buttonClass } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { useDb } from "../../hooks/useDb";
import { BackupSizer } from "./BackupSizer";
import { ProductCard } from "./ProductCard";
import { StoreBanner } from "./StoreBanner";

const catMeta: Record<string, { icon: typeof HomeIcon; blurb: string }> = {
  "Home backup": { icon: HomeIcon, blurb: "Inverter replacements for lights, fans and Wi-Fi" },
  "Solar storage": { icon: Sun, blurb: "Wall-mount packs for rooftop solar" },
  "E-rickshaw": { icon: Zap, blurb: "Rugged packs for three-wheeler fleets" },
  "Two-wheeler": { icon: Bike, blurb: "Removable batteries for electric scooters" },
  Telecom: { icon: RadioTower, blurb: "Rack-mount backup for towers and servers" },
};

const steps = [
  ["Cell grading", "Capacity and internal resistance are matched before assembly."],
  ["Pack assembly", "Cells are welded into modules with insulation and thermal spacing."],
  ["BMS fitting", "The battery management system guards voltage, current and temperature."],
  ["Load testing", "Each pack is charged and discharged and its result logged."],
  ["Dispatch", "Packs ship from Pune, Delhi or Bengaluru."],
];

export function Home() {
  const db = useDb();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 50);
  }, [location.hash]);

  const cats = [...new Set(db.products.map((p) => p.cat))];
  const featured = ["VN-HB12100", "VN-HB12150", "VN-SR51100", "VN-ER51105"]
    .map((sku) => db.products.find((p) => p.sku === sku))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <StoreBanner />

      <section className="hero-banner relative overflow-hidden border-b border-line">
        <div className="relative mx-auto grid max-w-[1160px] items-center gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-ink/30 bg-surface/80 px-3 py-1 text-xs font-semibold text-muted backdrop-blur-sm">
              <MapPin size={13} className="text-accent-ink" /> Made in Pune · shipping across India
            </span>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,4rem)] font-stretch-[125%] font-extrabold">
              Know your backup <span className="text-accent-ink">before the power cuts.</span>
            </h1>
            <p className="mt-4 max-w-[54ch] text-[1.1rem] text-muted">
              {config.brand} builds lithium iron phosphate packs for homes, rooftop solar, e-rickshaws, scooters and
              telecom sites. Pick what you need to keep running and see the battery that fits.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/shop" className={buttonClass("primary")}>
                Shop all batteries <ArrowRight size={16} />
              </Link>
              <Link to="/backup-calculator" className={buttonClass()}>
                <BatteryCharging size={16} /> Size my backup
              </Link>
            </div>
            <ul className="mt-7 grid gap-2 text-sm text-muted">
              <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-accent-ink" /> Up to 8-year warranty on solar storage packs</li>
              <li className="flex items-center gap-2"><Truck size={16} className="text-accent-ink" /> Free shipping on orders over {inr(config.freeShippingAbove)}</li>
              <li className="flex items-center gap-2"><Package size={16} className="text-accent-ink" /> GST invoice with every order</li>
            </ul>
          </div>
          <BackupSizer />
        </div>
      </section>

      <div className="mx-auto max-w-[1160px] px-5">
        <section aria-label="Why buy from VoltNest" className="grid gap-3 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [BatteryCharging, "Long cycle life", "2,000 to 6,000 cycles depending on the pack"],
            [ShieldCheck, "Real warranties", "3 to 8 years, tracked by serial number"],
            [Truck, "Three dispatch hubs", "Pune, Delhi and Bengaluru warehouses"],
            [Sun, "Built for Indian homes", "Tested for high ambient temperatures"],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof HomeIcon;
            return (
              <div key={title as string} className="flex gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-accent-ink">
                  <I size={17} />
                </span>
                <div>
                  <div className="font-semibold">{title as string}</div>
                  <div className="text-sm text-muted">{text as string}</div>
                </div>
              </div>
            );
          })}
        </section>

        <section className="py-14" aria-labelledby="cat-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="cat-heading" className="text-[clamp(1.6rem,3vw,2.3rem)]">Shop by application</h2>
              <p className="mt-2 text-muted">Every pack is a direct replacement for the lead-acid or lithium it replaces.</p>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink">
              View all packs <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {cats.map((cat) => {
              const meta = catMeta[cat] ?? { icon: Zap, blurb: db.products.find((p) => p.cat === cat)?.use ?? "" };
              const Icon = meta.icon;
              const items = db.products.filter((p) => p.cat === cat);
              const from = Math.min(...items.map((p) => p.price));
              return (
                <Link
                  key={cat}
                  to={`/shop?cat=${encodeURIComponent(cat)}`}
                  className="group flex flex-col rounded-xl border border-line bg-surface p-4 no-underline transition-colors hover:border-accent-ink"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-raise text-accent-ink">
                    <Icon size={18} />
                  </span>
                  <b className="mt-3 text-ink">{cat}</b>
                  <span className="mt-1 flex-1 text-xs text-muted">{meta.blurb}</span>
                  <span className="mt-3 text-xs font-semibold text-accent-ink">
                    {items.length} {items.length === 1 ? "pack" : "packs"} · from {inr(from)}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="border-t border-line py-14" aria-labelledby="featured-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="featured-heading" className="text-[clamp(1.6rem,3vw,2.3rem)]">Popular packs</h2>
              <p className="mt-2 text-muted">List prices before GST. Cycle life is a design rating for sample purposes.</p>
            </div>
            <Link to="/shop" className={buttonClass("default", "sm")}>
              Compare all {db.products.length} packs
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.sku} product={p} />
            ))}
          </div>
        </section>

        <section id="process" className="scroll-mt-20 border-t border-line py-14">
          <h2 className="text-[clamp(1.6rem,3vw,2.3rem)]">How a pack is built</h2>
          <p className="mt-2 text-muted">Every pack carries a serial number that follows it from cell to warranty claim.</p>
          <ol className="mt-8 grid gap-6 border-t-[3px] border-accent sm:grid-cols-2 lg:grid-cols-5">
            {steps.map(([title, text], i) => (
              <li key={title} className="text-sm text-muted">
                <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent font-bold text-on-accent">
                  {i + 1}
                </span>
                <b className="block text-[15px] text-ink">{title}</b>
                {text}
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-4 border-t border-line py-14 md:grid-cols-2">
          <Card className="flex flex-col items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-raise text-accent-ink"><MapPin size={19} /></span>
            <h3 className="text-xl">Prefer to buy locally?</h3>
            <p className="text-sm text-muted">Our sample network has distributors and dealers across India who can install and service your pack.</p>
            <Link to="/dealers" className={buttonClass()}>Find a dealer <ArrowRight size={15} /></Link>
          </Card>
          <Card className="flex flex-col items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-raise text-accent-ink"><Factory size={19} /></span>
            <h3 className="text-xl">Need bulk or project pricing?</h3>
            <p className="text-sm text-muted">Send an enquiry and our regional sales team will get back with a quotation.</p>
            <Link to="/contact" className={buttonClass()}>Get a quote <ArrowRight size={15} /></Link>
          </Card>
        </section>
      </div>
    </>
  );
}
