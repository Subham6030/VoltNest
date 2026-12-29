import { Download } from "lucide-react";
import { config } from "../../lib/config";
import { downloadCsv } from "../../lib/csv";
import { inr } from "../../lib/format";
import { dealer } from "../../lib/store";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";
import { DealerHead } from "./DealerHead";
import { useDealerPortal } from "./DealerPortalLayout";

export function PriceList() {
  const db = useDb();
  const { me } = useDealerPortal();
  const d = dealer(me);
  if (!d) return null;
  const discount = config.tiers[d.tier];
  const yourPrice = (listPrice: number) => Math.round(listPrice * (1 - discount));

  return (
    <>
      <DealerHead
        title="Price list"
        extra={
          <Button
            size="sm"
            onClick={() =>
              downloadCsv("price-list.csv", [
                ["SKU", "Battery", "kWh", "Warranty years", "List price", "Your price"],
                ...db.products.map((p) => [p.sku, p.name, p.kwh, p.warranty, p.price, yourPrice(p.price)]),
              ])
            }
          >
            <Download size={14} /> Download CSV
          </Button>
        }
      />

      <p className="mb-3 text-sm text-muted">
        {d.tier} discount: <b className="text-ink">{Math.round(discount * 100)}%</b> off list. GST extra.
      </p>

      <Card className="p-0">
        <Table
          heads={["Battery", "#Energy", "#Warranty", "#List price", "#Your price"]}
          rows={db.products.map((p) => [
            <Td key="b">
              <b>{p.name}</b>
              <div className="text-xs text-muted">{p.sku}</div>
            </Td>,
            <Td key="e" num>{p.kwh} kWh</Td>,
            <Td key="w" num>{p.warranty} years</Td>,
            <Td key="l" num className="text-muted">{inr(p.price)}</Td>,
            <Td key="y" num><b>{inr(yourPrice(p.price))}</b></Td>,
          ])}
        />
      </Card>
    </>
  );
}
