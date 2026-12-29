import { date, short } from "../../lib/format";
import { liveOrders, outstanding, rep, totals } from "../../lib/store";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";

export function Dealers() {
  const db = useDb();
  const live = liveOrders();

  return (
    <>
      <PageHeader title="Dealers and distributors" />
      <Card className="p-0">
        <Table
          heads={["Partner", "Tier", "Rep", "#Sales, 6 months", "#Unpaid", "#Credit used", "Last order"]}
          rows={db.dealers.map((d) => {
            const os = live.filter((o) => o.dealerId === d.id);
            const out = outstanding(d.id);
            const sales = os.reduce((s, o) => s + totals(o).taxable, 0);
            const last = os.length ? os.map((o) => o.date).sort().at(-1) : undefined;
            return [
              <Td key="p">
                <b>{d.name}</b>
                <div className="text-xs text-muted">{d.city}, {d.contact}</div>
              </Td>,
              <Td key="t">{d.tier}</Td>,
              <Td key="r">{rep(d.rep)?.name}</Td>,
              <Td key="s" num>{short(sales)}</Td>,
              <Td key="u" num>{short(out)}</Td>,
              <Td key="c" num>{Math.round((out / d.creditLimit) * 100)}%</Td>,
              <Td key="l">{last ? date(last) : "None"}</Td>,
            ];
          })}
        />
      </Card>
    </>
  );
}
