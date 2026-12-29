import { useNavigate } from "react-router-dom";
import { config } from "../../lib/config";
import { inr } from "../../lib/format";
import { available, dealer, outstanding, placeOrder, product, totals, whFor } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";
import { DealerHead } from "./DealerHead";
import { useDealerPortal } from "./DealerPortalLayout";

export function PlaceOrder() {
  const db = useDb();
  const { me, cart, setCart } = useDealerPortal();
  const navigate = useNavigate();
  const toast = useToast();
  const d = dealer(me);
  if (!d) return null;

  const discount = config.tiers[d.tier];
  const wh = whFor(d.region);
  const yourPrice = (listPrice: number) => Math.round(listPrice * (1 - discount));
  const availability = (sku: string) => {
    const n = available(sku, wh);
    return n >= 10 ? "In stock" : n > 0 ? "Limited" : "On order";
  };

  const lines = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([sku, qty]) => ({ sku, qty, price: product(sku)?.price ?? 0 }))
    .filter((l) => product(l.sku));
  const doc = { lines, discount, shipping: 0 };
  const t = totals(doc);
  const units = lines.reduce((s, l) => s + l.qty, 0);

  const setQty = (sku: string, raw: string) => {
    const n = Math.min(500, Math.max(0, Math.floor(+raw || 0)));
    setCart((prev) => {
      const next = { ...prev };
      if (n > 0) next[sku] = n;
      else delete next[sku];
      return next;
    });
  };

  const place = () => {
    if (!lines.length) return;
    const out = outstanding(me);
    if (out + t.total > d.creditLimit) {
      toast(`Over your credit limit by ${inr(out + t.total - d.creditLimit)}. Reduce the order or clear dues.`);
      return;
    }
    const placed = placeOrder({
      dealerId: me,
      customer: d.name,
      region: d.region,
      rep: d.rep,
      source: "Dealer portal",
      channel: "Dealer portal",
      wh,
      lines,
      discount,
      shipping: 0,
    });
    setCart({});
    navigate("/portal/orders");
    toast(`${placed.id} placed. It is now pending confirmation.`);
  };

  return (
    <>
      <DealerHead title="Place order" />
      <Card className="p-0">
        <Table
          heads={["Battery", "Availability", "#List", "#Your price", "Quantity"]}
          rows={db.products.map((p) => [
            <Td key="b">
              <b>{p.name}</b>
              <div className="text-xs text-muted">{p.sku}, {p.cat}</div>
            </Td>,
            <Td key="a"><Badge>{availability(p.sku)}</Badge></Td>,
            <Td key="l" num className="text-muted">{inr(p.price)}</Td>,
            <Td key="y" num>{inr(yourPrice(p.price))}</Td>,
            <Td key="q">
              <input
                type="number"
                min={0}
                max={500}
                step={1}
                value={cart[p.sku] ?? ""}
                placeholder="0"
                onChange={(e) => setQty(p.sku, e.target.value)}
                aria-label={`Quantity of ${p.name}`}
                className="input w-24 py-1"
              />
            </Td>,
          ])}
        />
      </Card>

      <Card className="sticky bottom-3 mt-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        <div>
          {lines.length ? (
            <>
              <b className="text-lg">
                {units} {units === 1 ? "unit" : "units"}, {inr(t.total)}
              </b>
              <div className="text-xs text-muted">
                Includes {inr(t.discount)} {d.tier} discount and {inr(t.gst)} GST. Ships from {wh}.
              </div>
            </>
          ) : (
            <span className="text-muted">Enter a quantity to start your order.</span>
          )}
        </div>
        <Button variant="primary" disabled={!lines.length} onClick={place}>
          Place order
        </Button>
      </Card>
    </>
  );
}
