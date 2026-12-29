import { useState } from "react";
import { Download } from "lucide-react";
import { downloadCsv } from "../../lib/csv";
import { totals } from "../../lib/store";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { useDb } from "../../hooks/useDb";
import { ErpOrderTable } from "./ErpOrderTable";

const statuses = ["Open", "All", "Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"];

export function ErpOrders() {
  const db = useDb();
  const [status, setStatus] = useState("Open");

  const filtered = db.orders
    .filter((o) =>
      status === "All" ? true : status === "Open" ? !["Delivered", "Cancelled"].includes(o.status) : o.status === status,
    )
    .slice()
    .reverse();

  const exportCsv = () =>
    downloadCsv("orders.csv", [
      ["Order", "Date", "Customer", "Warehouse", "Status", "Paid", "Taxable", "GST", "Total"],
      ...db.orders.map((o) => {
        const t = totals(o);
        return [o.id, o.date, o.customer, o.wh, o.status, o.paid ? "Yes" : "No", t.taxable, t.gst, t.total];
      }),
    ]);

  return (
    <>
      <PageHeader
        title="Orders"
        actions={
          <Button onClick={exportCsv}>
            <Download size={15} /> Download CSV
          </Button>
        }
      />
      <div className="mb-3 flex flex-wrap gap-2.5">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Order status" className="input w-auto min-w-[160px]">
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <Card className="p-0">
        <ErpOrderTable orders={filtered} />
      </Card>
    </>
  );
}
