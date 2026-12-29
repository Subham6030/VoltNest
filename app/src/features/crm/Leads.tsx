import { useState } from "react";
import { Download, Plus } from "lucide-react";
import { downloadCsv } from "../../lib/csv";
import { inr } from "../../lib/format";
import { rep } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useDb } from "../../hooks/useDb";
import { LeadFilters } from "./LeadFilters";
import { LeadModal } from "./LeadModal";
import { NewLeadModal } from "./NewLeadModal";

export function Leads() {
  const db = useDb();
  const [q, setQ] = useState("");
  const [repFilter, setRepFilter] = useState("");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const filtered = db.leads
    .filter(
      (l) =>
        (!repFilter || l.rep === repFilter) &&
        (l.company + l.contact + l.city).toLowerCase().includes(q.toLowerCase()),
    )
    .slice()
    .reverse();

  const exportCsv = () =>
    downloadCsv("leads.csv", [
      ["ID", "Company", "Contact", "Phone", "City", "Source", "Rep", "Stage", "Value"],
      ...db.leads.map((l) => [
        l.id, l.company, l.contact, l.phone, l.city, l.source, rep(l.rep)?.name ?? "", l.stage, l.value,
      ]),
    ]);

  return (
    <>
      <PageHeader
        title="Leads"
        actions={
          <>
            <Button onClick={exportCsv}>
              <Download size={15} /> Download CSV
            </Button>
            <Button variant="primary" onClick={() => setNewOpen(true)}>
              <Plus size={15} /> Add lead
            </Button>
          </>
        }
      />
      <LeadFilters q={q} setQ={setQ} repFilter={repFilter} setRepFilter={setRepFilter} reps={db.reps} />
      <Card className="p-0">
        <Table
          heads={["Company", "Contact", "Source", "Rep", "Stage", "#Value"]}
          rows={filtered.map((l) => [
            <Td key="c"><Button size="sm" onClick={() => setLeadId(l.id)}>{l.company}</Button></Td>,
            <Td key="p">
              {l.contact}
              <div className="text-xs text-muted">{l.phone}</div>
            </Td>,
            <Td key="s">{l.source}</Td>,
            <Td key="r">{rep(l.rep)?.name}</Td>,
            <Td key="st"><Badge>{l.stage}</Badge></Td>,
            <Td key="v" num>{inr(l.value)}</Td>,
          ])}
          empty="No leads match. Clear the search or add a lead."
        />
      </Card>
      {leadId && <LeadModal leadId={leadId} onClose={() => setLeadId(null)} />}
      {newOpen && <NewLeadModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
