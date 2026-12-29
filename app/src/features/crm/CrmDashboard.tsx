import { useState } from "react";
import { Plus } from "lucide-react";
import { date, short, today } from "../../lib/format";
import { liveOrders, monthly, rep } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card, CardTitle } from "../../components/ui/Card";
import { Bars, HBars } from "../../components/ui/Charts";
import { Kpis } from "../../components/ui/Kpis";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";
import { LeadModal, STAGES } from "./LeadModal";
import { NewLeadModal } from "./NewLeadModal";

const sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((s, x) => s + f(x), 0);

export function CrmDashboard() {
  const db = useDb();
  const [leadId, setLeadId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const leads = db.leads;
  const open = () => leads.filter((l) => !["Won", "Lost"].includes(l.stage));
  const won = leads.filter((l) => l.stage === "Won").length;
  const closed = won + leads.filter((l) => l.stage === "Lost").length;
  const month = monthly(liveOrders());
  const due = open()
    .filter((l) => l.followUp && l.followUp <= today())
    .sort((a, b) => a.followUp.localeCompare(b.followUp));
  const sourceNames = [...new Set(leads.map((l) => l.source))];
  const sources: [string, number][] = sourceNames
    .map((s) => [s, leads.filter((l) => l.source === s).length] as [string, number])
    .sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHeader
        title="Sales dashboard"
        actions={
          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus size={15} /> Add lead
          </Button>
        }
      />
      <Kpis
        items={[
          [short(sum(open(), (l) => l.value)), "Open pipeline"],
          [short(month.at(-1)?.value ?? 0), "Sales this month, before GST"],
          [closed ? Math.round((won / closed) * 100) + "%" : "0%", "Win rate on closed leads"],
          [due.length, "Follow-ups due or overdue"],
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Monthly sales before GST</CardTitle>
          <Bars data={month} label="Monthly sales" />
        </Card>
        <Card>
          <CardTitle>Open pipeline by stage</CardTitle>
          <HBars items={STAGES.slice(0, 4).map((s) => [s, sum(leads.filter((l) => l.stage === s), (l) => l.value)])} />
          <h3 className="mt-5 mb-1 text-base">Leads by source</h3>
          <HBars items={sources} fmt={(v) => String(v)} />
        </Card>
      </div>
      <Card className="mt-4 p-0">
        <div className="px-5 pt-4 pb-2">
          <h3 className="text-base">Follow-ups due</h3>
        </div>
        <Table
          heads={["Company", "Rep", "Stage", "#Value", "Due"]}
          rows={due.map((l) => [
            <Td key="c"><Button size="sm" onClick={() => setLeadId(l.id)}>{l.company}</Button></Td>,
            <Td key="r">{rep(l.rep)?.name}</Td>,
            <Td key="s"><Badge>{l.stage}</Badge></Td>,
            <Td key="v" num>{short(l.value)}</Td>,
            <Td key="d">{l.followUp < today() ? <Badge tone="bad">Overdue, {date(l.followUp)}</Badge> : date(l.followUp)}</Td>,
          ])}
          empty="No follow-ups due. Check the pipeline for leads without a next date."
        />
      </Card>
      {leadId && <LeadModal leadId={leadId} onClose={() => setLeadId(null)} />}
      {newOpen && <NewLeadModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
