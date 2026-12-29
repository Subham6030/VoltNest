import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { short } from "../../lib/format";
import { dealer, monthly, outstanding } from "../../lib/store";
import type { Order } from "../../lib/types";
import { Card, CardTitle } from "../../components/ui/Card";
import { Bars } from "../../components/ui/Charts";
import { InvoiceModal } from "../../components/ui/InvoiceModal";
import { Kpis } from "../../components/ui/Kpis";
import { useDb } from "../../hooks/useDb";
import { DealerHead } from "./DealerHead";
import { useDealerPortal } from "./DealerPortalLayout";
import { PortalOrderTable } from "./PortalOrderTable";

export function PortalOverview() {
  const db = useDb();
  const { me, setCart } = useDealerPortal();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Order | null>(null);

  const d = dealer(me);
  const mine = db.orders.filter((o) => o.dealerId === me).slice().reverse();
  const liveMine = mine.filter((o) => o.status !== "Cancelled");
  const out = outstanding(me);
  const monthlyData = monthly(liveMine);
  const inProgress = mine.filter((o) => !["Delivered", "Cancelled"].includes(o.status)).length;

  const reorder = (o: Order) => {
    const next: Record<string, number> = {};
    o.lines.forEach((l) => {
      next[l.sku] = (next[l.sku] || 0) + l.qty;
    });
    setCart(next);
    navigate("/portal/order");
  };

  if (!d) return null;

  return (
    <>
      <DealerHead title="Overview" />
      <Kpis
        items={[
          [short(monthlyData.at(-1)?.value ?? 0), "Purchases this month"],
          [short(out), "Amount due"],
          [short(Math.max(0, d.creditLimit - out)), "Credit available of " + short(d.creditLimit)],
          [inProgress, "Orders in progress"],
        ]}
      />
      <Card>
        <CardTitle>Your purchases before GST</CardTitle>
        <div className="max-w-3xl">
          <Bars data={monthlyData} label="Purchases by month" />
        </div>
      </Card>
      <Card className="mt-4 p-0">
        <div className="px-5 pt-4 pb-2">
          <h3 className="text-base">Recent orders</h3>
        </div>
        <PortalOrderTable
          orders={mine.slice(0, 5)}
          onInvoice={setInvoice}
          onReorder={reorder}
        />
      </Card>
      {invoice && <InvoiceModal doc={invoice} onClose={() => setInvoice(null)} />}
    </>
  );
}
