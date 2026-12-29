import { date, inr } from "../../lib/format";
import { product, totals } from "../../lib/store";
import type { Order } from "../../lib/types";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Table, Td } from "../../components/ui/Table";

const heads = ["Order", "Items", "#Total", "Status", "Payment", ""];

export function PortalOrderTable({
  orders,
  onInvoice,
  onReorder,
  empty = "No orders yet. Open Place order to start.",
}: {
  orders: Order[];
  onInvoice: (o: Order) => void;
  onReorder: (o: Order) => void;
  empty?: string;
}) {
  return (
    <Table
      heads={heads}
      rows={orders.map((o) => [
        <Td key="id">
          {o.id}
          <div className="text-xs text-muted">{date(o.date)}</div>
        </Td>,
        <Td key="items">
          {o.lines.map((l) => (
            <div key={l.sku}>{l.qty} × {product(l.sku)?.name ?? l.sku}</div>
          ))}
        </Td>,
        <Td key="total" num>{inr(totals(o).total)}</Td>,
        <Td key="status"><Badge>{o.status}</Badge></Td>,
        <Td key="pay">{o.status === "Cancelled" ? "" : <Badge>{o.paid ? "Paid" : "Due"}</Badge>}</Td>,
        <Td key="actions">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => onInvoice(o)}>Invoice</Button>
            <Button size="sm" onClick={() => onReorder(o)}>Order again</Button>
          </div>
        </Td>,
      ])}
      empty={empty}
    />
  );
}
