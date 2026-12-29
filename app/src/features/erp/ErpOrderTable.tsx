import { useState } from "react";
import { date, inr } from "../../lib/format";
import { advanceOrder, cancelOrder, saveDb, totals } from "../../lib/store";
import type { Order, OrderStatus } from "../../lib/types";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { InvoiceModal } from "../../components/ui/InvoiceModal";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

const nextLabel: Partial<Record<OrderStatus, string>> = {
  Pending: "Confirm",
  Confirmed: "Mark packed",
  Packed: "Ship",
  Shipped: "Mark delivered",
};

export function ErpOrderTable({ orders, empty }: { orders: Order[]; empty?: string }) {
  useDb();
  const toast = useToast();
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const invoice = invoiceId ? orders.find((o) => o.id === invoiceId) : undefined;

  const advance = (id: string) => {
    const err = advanceOrder(id);
    if (err) toast(err);
  };

  return (
    <>
      <Table
        heads={["Order", "Customer", "Warehouse", "#Units", "#Total", "Status", "Payment", ""]}
        rows={orders.map((o) => [
          <Td key="id">
            <Button size="sm" onClick={() => setInvoiceId(o.id)}>{o.id}</Button>
            <div className="text-xs text-muted">{date(o.date)}</div>
          </Td>,
          <Td key="c">
            {o.customer}
            <div className="text-xs text-muted">{o.source}</div>
          </Td>,
          <Td key="w">{o.wh}</Td>,
          <Td key="u" num>{o.lines.reduce((s, l) => s + l.qty, 0)}</Td>,
          <Td key="t" num>{inr(totals(o).total)}</Td>,
          <Td key="s"><Badge>{o.status}</Badge></Td>,
          <Td key="p">
            {o.status === "Cancelled" ? (
              ""
            ) : o.paid ? (
              <Badge>Paid</Badge>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  o.paid = true;
                  saveDb();
                  toast("Payment recorded for " + o.id);
                }}
              >
                Record payment
              </Button>
            )}
          </Td>,
          <Td key="a">
            <div className="flex flex-wrap gap-2">
              {nextLabel[o.status] && (
                <Button size="sm" variant="primary" onClick={() => advance(o.id)}>
                  {nextLabel[o.status]}
                </Button>
              )}
              {["Pending", "Confirmed", "Packed"].includes(o.status) && (
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    if (window.confirm("Cancel order " + o.id + "?")) {
                      cancelOrder(o.id);
                      toast(`${o.id} cancelled`);
                    }
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </Td>,
        ])}
        empty={empty ?? "No orders with this status."}
      />
      {invoice && <InvoiceModal doc={invoice} onClose={() => setInvoiceId(null)} />}
    </>
  );
}
