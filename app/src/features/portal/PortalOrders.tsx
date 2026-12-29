import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { buttonClass } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { InvoiceModal } from "../../components/ui/InvoiceModal";
import type { Order } from "../../lib/types";
import { useDb } from "../../hooks/useDb";
import { DealerHead } from "./DealerHead";
import { useDealerPortal } from "./DealerPortalLayout";
import { PortalOrderTable } from "./PortalOrderTable";

export function PortalOrders() {
  const db = useDb();
  const { me, setCart } = useDealerPortal();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Order | null>(null);

  const mine = db.orders.filter((o) => o.dealerId === me).slice().reverse();

  const reorder = (o: Order) => {
    const next: Record<string, number> = {};
    o.lines.forEach((l) => {
      next[l.sku] = (next[l.sku] || 0) + l.qty;
    });
    setCart(next);
    navigate("/portal/order");
  };

  return (
    <>
      <DealerHead
        title="My orders"
        extra={
          <Link to="/portal/order" className={buttonClass("primary", "sm")}>
            Place order
          </Link>
        }
      />
      <Card className="p-0">
        <PortalOrderTable orders={mine} onInvoice={setInvoice} onReorder={reorder} empty="No orders yet." />
      </Card>
      {invoice && <InvoiceModal doc={invoice} onClose={() => setInvoice(null)} />}
    </>
  );
}
