import { useState } from "react";
import { short } from "../../lib/format";
import { available, coverDays, incoming, isLow, liveOrders, onHand, totals } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card, CardTitle } from "../../components/ui/Card";
import { HBars } from "../../components/ui/Charts";
import { Kpis } from "../../components/ui/Kpis";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";
import { NewPOModal, suggestedQty } from "./ErpModals";
import { ErpOrderTable } from "./ErpOrderTable";

export function ErpOverview() {
  const db = useDb();
  const [poSku, setPoSku] = useState<string | null>(null);

  const openOrders = db.orders.filter((o) => !["Delivered", "Cancelled"].includes(o.status));
  const low = db.products.filter((p) => isLow(p.sku));
  const unpaid = liveOrders()
    .filter((o) => !o.paid)
    .reduce((s, o) => s + totals(o).total, 0);
  const stockValue = db.products.reduce((s, p) => s + onHand(p.sku) * p.cost, 0);
  const pending = db.orders.filter((o) => o.status === "Pending").slice().reverse();
  const whValues: [string, number][] = db.warehouses.map((w) => [
    w,
    db.products.reduce((s, p) => s + onHand(p.sku, w) * p.cost, 0),
  ]);

  return (
    <>
      <PageHeader title="Operations overview" />
      <Kpis
        items={[
          [openOrders.length, "Open orders"],
          [short(unpaid), "Unpaid receivables"],
          [short(stockValue), "Stock value at cost"],
          [low.length, "Batteries below reorder level"],
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-0">
          <div className="px-5 pt-4 pb-2">
            <CardTitle className="mb-0">Reorder now</CardTitle>
          </div>
          <Table
            heads={["Battery", "#Free", "#Incoming", "#Cover", ""]}
            rows={low.map((p) => {
              const suggest = suggestedQty(p);
              return [
                <Td key="b">{p.name}</Td>,
                <Td key="f" num>{available(p.sku)}</Td>,
                <Td key="i" num>{incoming(p.sku)}</Td>,
                <Td key="c" num>{coverDays(p.sku)}</Td>,
                <Td key="a">
                  {suggest ? (
                    <Button size="sm" onClick={() => setPoSku(p.sku)}>
                      Order {suggest}
                    </Button>
                  ) : (
                    <Badge>Ordered</Badge>
                  )}
                </Td>,
              ];
            })}
            empty="All batteries are above reorder level."
          />
        </Card>
        <Card>
          <CardTitle>Stock value by warehouse</CardTitle>
          <HBars items={whValues} />
        </Card>
      </div>
      <Card className="mt-4 p-0">
        <div className="px-5 pt-4 pb-2">
          <h3 className="text-base">Waiting for confirmation</h3>
        </div>
        <ErpOrderTable orders={pending} />
      </Card>
      {poSku && <NewPOModal initialSku={poSku} onClose={() => setPoSku(null)} />}
    </>
  );
}
