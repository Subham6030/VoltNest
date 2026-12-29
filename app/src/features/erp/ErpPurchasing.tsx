import { useState } from "react";
import { Plus } from "lucide-react";
import { date } from "../../lib/format";
import { product, receivePO } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";
import { NewPOModal } from "./ErpModals";

export function ErpPurchasing() {
  const db = useDb();
  const toast = useToast();
  const [newOpen, setNewOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Purchase orders"
        actions={
          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus size={15} /> New purchase order
          </Button>
        }
      />
      <Card className="p-0">
        <Table
          heads={["PO", "Supplier", "Battery", "#Qty", "To", "Expected", "Status", ""]}
          rows={db.purchaseOrders
            .slice()
            .reverse()
            .map((p) => [
              <Td key="id">{p.id}</Td>,
              <Td key="s">{p.supplier}</Td>,
              <Td key="b">{product(p.sku)?.name ?? p.sku}</Td>,
              <Td key="q" num>{p.qty}</Td>,
              <Td key="w">{p.wh}</Td>,
              <Td key="e">{date(p.eta)}</Td>,
              <Td key="st"><Badge>{p.status}</Badge></Td>,
              <Td key="a">
                {p.status === "Ordered" ? (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      receivePO(p.id);
                      toast(`${p.id} received into stock`);
                    }}
                  >
                    Receive stock
                  </Button>
                ) : (
                  ""
                )}
              </Td>,
            ])}
        />
      </Card>
      {newOpen && <NewPOModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
