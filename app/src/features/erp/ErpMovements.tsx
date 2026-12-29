import { date } from "../../lib/format";
import { product } from "../../lib/store";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";

export function ErpMovements() {
  const db = useDb();

  return (
    <>
      <PageHeader title="Stock log" />
      <Card className="p-0">
        <Table
          heads={["Date", "Battery", "Warehouse", "#Change", "Reason"]}
          rows={db.movements.map((m) => [
            <Td key="d">{date(m.date)}</Td>,
            <Td key="b">{product(m.sku)?.name ?? m.sku}</Td>,
            <Td key="w">{m.wh}</Td>,
            <Td key="q" num>{m.qty > 0 ? "+" : ""}{m.qty}</Td>,
            <Td key="r">{m.reason}</Td>,
          ])}
          empty="No movements yet. Ship an order or receive a purchase order and it will be logged here."
        />
      </Card>
    </>
  );
}
