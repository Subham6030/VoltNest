import { Link } from "react-router-dom";
import { date, inr, today } from "../../lib/format";
import { nextId, product, saveDb, setLeadStage } from "../../lib/store";
import type { LeadStage, Quote } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { Field } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

export const STAGES: LeadStage[] = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];

export function LeadModal({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const lead = db.leads.find((l) => l.id === leadId);
  if (!lead) return null;
  const p = product(lead.sku);

  return (
    <Modal title={lead.company} onClose={onClose} wide>
      <p className="text-sm text-muted">
        {lead.contact}, {lead.phone}
        {lead.email ? `, ${lead.email}` : ""}, {lead.city}. Source: {lead.source}.
      </p>
      {lead.orderId ? (
        <p className="mt-1 text-sm text-muted">
          Online order{" "}
          <Link to={`/order/${lead.orderId}`} className="font-semibold text-accent-ink">
            {lead.orderId}
          </Link>
        </p>
      ) : null}
      <p className="my-2 text-sm">
        {lead.qty} × {p?.name ?? lead.sku}, list value <b>{inr(lead.value)}</b>
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Field label="Stage">
          <select value={lead.stage} onChange={(e) => setLeadStage(lead.id, e.target.value as LeadStage)} className="input">
            {STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Sales rep">
          <select
            value={lead.rep}
            onChange={(e) => {
              lead.rep = e.target.value;
              saveDb();
            }}
            className="input"
          >
            {db.reps.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Next follow-up">
          <input
            type="date"
            value={lead.followUp}
            onChange={(e) => {
              lead.followUp = e.target.value;
              saveDb();
            }}
            className="input"
          />
        </Field>
      </div>

      <h3 className="mt-5 mb-1.5 text-base">Activity</h3>
      <div className="max-h-48 overflow-y-auto">
        {lead.notes.slice().reverse().map((n, i) => (
          <p key={i} className="border-b border-line py-1.5 text-sm">
            <span className="text-muted">{date(n.date)}</span> {n.text}
          </p>
        ))}
        {lead.notes.length === 0 && <p className="text-sm text-muted">No activity logged yet.</p>}
      </div>
      <form
        className="mt-2.5 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const note = String(f.get("note") || "").trim();
          if (!note) return;
          lead.notes.push({ date: today(), text: note });
          saveDb();
          e.currentTarget.reset();
        }}
      >
        <input name="note" placeholder="Log a call, visit or message" required aria-label="Note" className="input min-w-[200px] flex-1" />
        <Button type="submit">Add note</Button>
      </form>

      {lead.orderId ? null : (
        <>
          <h3 className="mt-5 mb-1.5 text-base">Quotation</h3>
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!p) {
                toast("This lead's battery is no longer in the catalogue.");
                return;
              }
              const f = new FormData(e.currentTarget);
              const qty = Math.max(1, Math.floor(+String(f.get("qty")) || 1));
              const disc = Math.min(25, Math.max(0, +String(f.get("disc")) || 0));
              const x: Quote = {
                id: nextId(db.quotes, "Q-", 300),
                leadId: lead.id,
                date: today(),
                status: "Sent",
                discount: disc / 100,
                lines: [{ sku: lead.sku, qty, price: p.price }],
              };
              db.quotes.push(x);
              lead.qty = qty;
              lead.value = p.price * qty;
              lead.notes.push({ date: today(), text: `Quotation ${x.id} created` });
              if (!["Won", "Lost"].includes(lead.stage)) lead.stage = "Proposal";
              saveDb();
              toast(`${x.id} created. Find it under Quotations.`);
              onClose();
            }}
          >
            <Field label="Quantity">
              <input name="qty" type="number" min={1} defaultValue={lead.qty} required className="input w-28" />
            </Field>
            <Field label="Discount %">
              <input name="disc" type="number" min={0} max={25} defaultValue={5} required className="input w-28" />
            </Field>
            <Button type="submit" variant="primary" className="mb-0.5">Create quotation</Button>
          </form>
        </>
      )}
    </Modal>
  );
}
