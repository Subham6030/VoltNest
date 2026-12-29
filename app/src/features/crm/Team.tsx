import { short, today } from "../../lib/format";
import { liveOrders, totals } from "../../lib/store";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";

const sumOf = <T,>(a: T[], f: (x: T) => number) => a.reduce((s, x) => s + f(x), 0);

export function Team() {
  const db = useDb();
  const month = today().slice(0, 7);
  const open = db.leads.filter((l) => !["Won", "Lost"].includes(l.stage));

  return (
    <>
      <PageHeader title="Sales team" />
      <Card className="p-0">
        <Table
          heads={["Rep", "Region", "#Open leads", "#Open value", "#Sold this month", "#Of monthly target"]}
          rows={db.reps.map((r) => {
            const mine = open.filter((l) => l.rep === r.id);
            const sold = sumOf(
              liveOrders().filter((o) => o.rep === r.id && o.date.startsWith(month)),
              (o) => totals(o).taxable,
            );
            return [
              <Td key="n">{r.name}</Td>,
              <Td key="r">{r.region}</Td>,
              <Td key="l" num>{mine.length}</Td>,
              <Td key="v" num>{short(sumOf(mine, (l) => l.value))}</Td>,
              <Td key="s" num>{short(sold)}</Td>,
              <Td key="p" num>{Math.round((sold / r.target) * 100)}%</Td>,
            ];
          })}
        />
        <p className="px-4 py-3 text-xs text-muted">Monthly target per rep: {short(db.reps[0]?.target ?? 0)}.</p>
      </Card>
    </>
  );
}
