import { useState } from "react";
import { date, inr, today } from "../../lib/format";
import { placeOrder, saveDb, totals, whFor } from "../../lib/store";
import type { Quote } from "../../lib/types";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { InvoiceModal } from "../../components/ui/InvoiceModal";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

export function Quotations() {
  const db = useDb();
  const toast = useToast();
  const [viewQuote, setViewQuote] = useState<Quote | null>(null);

  const accept = (id: string) => {
    const x = db.quotes.find((a) => a.id === id);
    if (!x) return;
    const l = db.leads.find((a) => a.id === x.leadId);
    if (!l) return;
    const o = placeOrder({
      customer: l.company,
      region: l.region,
      rep: l.rep,
      source: "CRM " + x.id,
      channel: "CRM",
      wh: whFor(l.region),
      lines: x.lines,
      discount: x.discount,
      shipping: 0,
    });
    x.status = "Accepted";
    l.stage = "Won";
    l.followUp = "";
    l.notes.push({ date: today(), text: `${x.id} accepted, order ${o.id} raised` });
    saveDb();
    toast(`${o.id} created and waiting in Inventory and orders.`);
  };

  return (
    <>
      <PageHeader title="Quotations" />
      <Card className="p-0">
        <Table
          heads={["Quote", "Customer", "Date", "Status", "#Total", ""]}
          rows={db.quotes
            .slice()
            .reverse()
            .map((x) => {
              const l = db.leads.find((a) => a.id === x.leadId);
              return [
                <Td key="id">{x.id}</Td>,
                <Td key="c">{l?.company ?? "Unknown"}</Td>,
                <Td key="d">{date(x.date)}</Td>,
                <Td key="s"><Badge>{x.status}</Badge></Td>,
                <Td key="t" num>{inr(totals(x).total)}</Td>,
                <Td key="a">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setViewQuote(x)}>View</Button>
                    {x.status === "Sent" && (
                      <Button size="sm" variant="primary" onClick={() => accept(x.id)}>
                        Convert to order
                      </Button>
                    )}
                  </div>
                </Td>,
              ];
            })}
          empty="No quotations yet. Open a lead and create one."
        />
      </Card>
      {viewQuote && (
        <InvoiceModal
          doc={{
            ...viewQuote,
            customer: db.leads.find((a) => a.id === viewQuote.leadId)?.company ?? "Customer",
          }}
          title="Quotation (demo)"
          onClose={() => setViewQuote(null)}
        />
      )}
    </>
  );
}
