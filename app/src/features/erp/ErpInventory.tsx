import { useState } from "react";
import { available, coverDays, isLow, onHand, reserved } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";
import { AdjustModal, TransferModal } from "./ErpModals";

export function ErpInventory() {
  const db = useDb();
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Inventory"
        actions={
          <>
            <Button onClick={() => setAdjustOpen(true)}>Adjust stock</Button>
            <Button onClick={() => setTransferOpen(true)}>Transfer stock</Button>
          </>
        }
      />
      <Card className="p-0">
        <Table
          heads={[
            "Battery",
            ...db.warehouses.map((w) => "#" + w),
            "#Reserved",
            "#Free",
            "#Reorder at",
            "#Cover",
            "Level",
          ]}
          rows={db.products.map((p) => [
            <Td key="b">
              {p.name}
              <div className="text-xs text-muted">{p.sku}</div>
            </Td>,
            ...db.warehouses.map((w) => <Td key={w} num>{onHand(p.sku, w)}</Td>),
            <Td key="r" num>{reserved(p.sku)}</Td>,
            <Td key="f" num><b>{available(p.sku)}</b></Td>,
            <Td key="re" num>{p.reorder}</Td>,
            <Td key="c" num>{coverDays(p.sku)}</Td>,
            <Td key="l"><Badge tone={isLow(p.sku) ? "bad" : "good"}>{isLow(p.sku) ? "Low stock" : "In stock"}</Badge></Td>,
          ])}
        />
        <p className="px-4 py-3 text-xs text-muted">
          Free is stock on hand less confirmed and packed orders. Cover uses the last 90 days of sales.
        </p>
      </Card>
      {adjustOpen && <AdjustModal onClose={() => setAdjustOpen(false)} />}
      {transferOpen && <TransferModal onClose={() => setTransferOpen(false)} />}
    </>
  );
}
