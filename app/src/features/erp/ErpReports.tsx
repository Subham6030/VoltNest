import { short } from "../../lib/format";
import { liveOrders, product } from "../../lib/store";
import { Card, CardTitle } from "../../components/ui/Card";
import { HBars } from "../../components/ui/Charts";
import { Kpis } from "../../components/ui/Kpis";
import { PageHeader } from "../../components/ui/PageHeader";
import { useDb } from "../../hooks/useDb";

export function ErpReports() {
  useDb();
  const lines = liveOrders().flatMap((o) =>
    o.lines.map((l) => ({
      ...l,
      net: l.qty * l.price * (1 - o.discount),
      region: o.region as string,
    })),
  );

  const by = (key: (l: (typeof lines)[number]) => string): [string, number][] => {
    const map: Record<string, number> = {};
    for (const l of lines) {
      const k = key(l);
      map[k] = (map[k] || 0) + l.net;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };

  const revenue = lines.reduce((s, l) => s + l.net, 0);
  const cost = lines.reduce((s, l) => s + l.qty * (product(l.sku)?.cost ?? 0), 0);
  const kwh = lines.reduce((s, l) => s + l.qty * (product(l.sku)?.kwh ?? 0), 0);

  return (
    <>
      <PageHeader title="Reports, last 6 months" subtitle="Based on all live demo orders, including online store orders." />
      <Kpis
        items={[
          [short(revenue), "Sales before GST"],
          [short(revenue - cost), "Gross margin"],
          [revenue ? Math.round(((revenue - cost) / revenue) * 100) + "%" : "0%", "Margin rate"],
          [kwh.toFixed(0) + " kWh", "Energy sold"],
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardTitle>By application</CardTitle>
          <HBars items={by((l) => product(l.sku)?.cat ?? "Other")} />
        </Card>
        <Card>
          <CardTitle>By region</CardTitle>
          <HBars items={by((l) => l.region)} />
        </Card>
        <Card>
          <CardTitle>By battery</CardTitle>
          <HBars items={by((l) => product(l.sku)?.name ?? l.sku)} />
        </Card>
      </div>
    </>
  );
}
