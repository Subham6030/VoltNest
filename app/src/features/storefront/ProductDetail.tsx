import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingCart, Truck, Zap } from "lucide-react";
import { addToCart } from "../../lib/cart";
import { config } from "../../lib/config";
import { inr } from "../../lib/format";
import { available } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button, buttonClass } from "../../components/ui/Button";
import { Card, CardTitle } from "../../components/ui/Card";
import { ProductVisual } from "../../components/ui/ProductVisual";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";
import { ProductCard } from "./ProductCard";
import { useStoreUI } from "./StoreContext";

export function ProductDetail() {
  const { slug } = useParams();
  const db = useDb();
  const navigate = useNavigate();
  const toast = useToast();
  const { openCart } = useStoreUI();
  const [qty, setQty] = useState(1);

  const product = db.products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1160px] px-5 py-16 text-center">
        <h1 className="text-2xl">Battery not found</h1>
        <p className="mt-2 text-muted">That product may have been renamed or removed from the sample catalogue.</p>
        <Link to="/shop" className={buttonClass("primary") + " mt-5"}>
          Back to all batteries
        </Link>
      </div>
    );
  }

  const free = available(product.sku);
  const stockLabel = free >= 10 ? "In stock" : free > 0 ? "Limited stock" : "On order";
  const stockTone = free >= 10 ? "good" : free > 0 ? "warn" : "bad";
  const delivered = Math.round(product.price * (1 + config.gstRate));
  const related = db.products.filter((p) => p.sku !== product.sku && p.cat === product.cat).slice(0, 3);
  const fallbackRelated = related.length
    ? related
    : db.products.filter((p) => p.sku !== product.sku).slice(0, 3);

  const add = (openDrawer: boolean) => {
    addToCart(product.sku, qty);
    toast(`${qty} × ${product.name} added to cart`);
    if (openDrawer) openCart();
  };

  const buyNow = () => {
    addToCart(product.sku, qty);
    navigate("/checkout");
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-muted" aria-label="Breadcrumb">
        <Link to="/shop" className="inline-flex items-center gap-1 text-muted no-underline hover:text-accent-ink">
          <ArrowLeft size={14} /> All batteries
        </Link>
        <span>/</span>
        <Link to={`/shop?cat=${encodeURIComponent(product.cat)}`} className="no-underline hover:text-accent-ink">
          {product.cat}
        </Link>
        <span>/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div>
          <div className="overflow-hidden rounded-xl border border-line">
            <ProductVisual product={product} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              [Zap, `${product.kwh} kWh`, "Usable energy"],
              [ShieldCheck, `${product.warranty} years`, "Warranty"],
              [Truck, "2–4 days", "Dispatch (demo)"],
            ].map(([Icon, value, label]) => {
              const I = Icon as typeof Zap;
              return (
                <div key={label as string} className="rounded-lg border border-line bg-surface p-3 text-center">
                  <I size={16} className="mx-auto text-accent-ink" />
                  <b className="mt-1 block text-sm">{value as string}</b>
                  <span className="text-xs text-muted">{label as string}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">{product.cat}</Badge>
            {product.badge ? <Badge tone="good">{product.badge}</Badge> : null}
            <Badge tone={stockTone}>{stockLabel}</Badge>
          </div>
          <h1 className="mt-3 text-[clamp(1.8rem,3.4vw,2.5rem)]">{product.name}</h1>
          <p className="mt-1 text-sm text-muted">SKU {product.sku}</p>
          <p className="mt-4 text-muted">{product.blurb}</p>

          <div className="mt-5 rounded-xl border border-line bg-surface p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-3xl font-bold tabular-nums">{inr(product.price)}</div>
                <div className="text-xs text-muted">
                  List price before GST · {inr(delivered)} incl. {Math.round(config.gstRate * 100)}% GST
                </div>
              </div>
              <span className="text-xs text-muted">Free shipping over {inr(config.freeShippingAbove)}</span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-md border border-line">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  className="cursor-pointer px-3 py-2 text-muted hover:text-ink"
                >
                  <Minus size={14} />
                </button>
                <input
                  aria-label="Quantity"
                  type="number"
                  min={1}
                  max={500}
                  value={qty}
                  onChange={(e) => setQty(Math.min(500, Math.max(1, Math.floor(+e.target.value) || 1)))}
                  className="w-14 border-0 bg-transparent py-2 text-center font-semibold tabular-nums outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((n) => Math.min(500, n + 1))}
                  className="cursor-pointer px-3 py-2 text-muted hover:text-ink"
                >
                  <Plus size={14} />
                </button>
              </span>
              <Button variant="primary" onClick={() => add(true)}>
                <ShoppingCart size={16} /> Add to cart
              </Button>
              <Button onClick={buyNow}>Buy now</Button>
            </div>
            <p className="mt-3 text-xs text-muted">
              {free > 0 ? `${free} units free to ship (demo stock, updates when orders are confirmed).` : "Currently on order — ask us for a lead time."}
            </p>
          </div>

          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {product.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <Check size={16} className="mt-0.5 shrink-0 text-accent-ink" /> {f}
              </li>
            ))}
          </ul>

          <p className="mt-5 text-sm text-muted">
            <b className="text-ink">Best for:</b> {product.use}.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Technical specifications</CardTitle>
          <Table
            heads={["Spec", "Value"]}
            rows={[
              [<Td key="a">Model</Td>, <Td key="b">{product.name}</Td>],
              [<Td key="a">SKU</Td>, <Td key="b">{product.sku}</Td>],
              [<Td key="a">Application</Td>, <Td key="b">{product.cat}</Td>],
              [<Td key="a">Nominal voltage</Td>, <Td key="b">{product.volt} V</Td>],
              [<Td key="a">Capacity</Td>, <Td key="b">{product.ah} Ah</Td>],
              [<Td key="a">Energy</Td>, <Td key="b">{product.kwh} kWh</Td>],
              [<Td key="a">Cycle life rating</Td>, <Td key="b">{product.cycles.toLocaleString("en-IN")} cycles</Td>],
              [<Td key="a">Warranty</Td>, <Td key="b">{product.warranty} years</Td>],
            ]}
          />
        </Card>
        <Card>
          <CardTitle>What you get</CardTitle>
          <div className="space-y-4 text-sm text-muted">
            <p>
              Genuine LiFePO4 cells graded and assembled in India, with a built-in BMS that protects against overcharge,
              deep discharge, overcurrent and high temperature.
            </p>
            <ul className="space-y-2">
              {["GST tax invoice (demo)", "Serial number linked to warranty records", "Printed installation and care guide", "Access to the VoltNest dealer network for service"].map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent-ink" /> {x}
                </li>
              ))}
            </ul>
            <p className="rounded-lg border border-line bg-raise/60 p-3 text-xs">
              Demo product information only. Specifications and warranties are sample data and must be verified before
              showing to real customers.
            </p>
          </div>
        </Card>
      </div>

      <section className="mt-12 border-t border-line pt-8">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2 className="text-2xl">You may also need</h2>
          <Link to="/shop" className="text-sm font-semibold text-accent-ink">View all batteries</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fallbackRelated.map((p) => (
            <ProductCard key={p.sku} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
