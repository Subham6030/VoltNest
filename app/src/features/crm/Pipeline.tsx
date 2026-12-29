import { useState, type DragEvent } from "react";
import { Plus } from "lucide-react";
import { cn } from "../../lib/cn";
import { short } from "../../lib/format";
import { product, setLeadStage } from "../../lib/store";
import type { LeadStage } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { useDb } from "../../hooks/useDb";
import { LeadFilters } from "./LeadFilters";
import { LeadModal, STAGES } from "./LeadModal";
import { NewLeadModal } from "./NewLeadModal";

export function Pipeline() {
  const db = useDb();
  const [q, setQ] = useState("");
  const [repFilter, setRepFilter] = useState("");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<LeadStage | null>(null);

  const matches = (company: string, contact: string, city: string, rep: string) =>
    (!repFilter || rep === repFilter) && (company + contact + city).toLowerCase().includes(q.toLowerCase());

  const onDrop = (e: DragEvent, stage: LeadStage) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain") || dragging;
    setOverStage(null);
    setDragging(null);
    if (id) setLeadStage(id, stage);
  };

  return (
    <>
      <PageHeader
        title="Pipeline"
        actions={
          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus size={15} /> Add lead
          </Button>
        }
      />
      <LeadFilters q={q} setQ={setQ} repFilter={repFilter} setRepFilter={setRepFilter} reps={db.reps} />

      <div className="grid grid-cols-[repeat(6,minmax(210px,1fr))] gap-2.5 overflow-x-auto pb-2">
        {STAGES.map((stage) => {
          const items = db.leads
            .filter((l) => l.stage === stage && matches(l.company, l.contact, l.city, l.rep))
            .sort((a, b) => b.value - a.value);
          return (
            <section
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                if (overStage !== stage) setOverStage(stage);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverStage((s) => (s === stage ? null : s));
              }}
              onDrop={(e) => onDrop(e, stage)}
              className={cn(
                "min-h-[260px] rounded-xl border bg-surface p-2.5 transition-colors",
                overStage === stage && dragging ? "border-accent" : "border-line",
              )}
            >
              <header className="mb-2 flex items-center justify-between gap-2">
                <span className="font-semibold">{stage} ({items.length})</span>
                <span className="text-xs text-muted">{short(items.reduce((s, l) => s + l.value, 0))}</span>
              </header>
              {items.map((l) => (
                <div
                  key={l.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", l.id);
                    e.dataTransfer.effectAllowed = "move";
                    setDragging(l.id);
                  }}
                  onDragEnd={() => {
                    setDragging(null);
                    setOverStage(null);
                  }}
                  className={cn(
                    "mb-2 cursor-grab rounded-lg bg-raise p-2.5 text-[13px] active:cursor-grabbing",
                    dragging === l.id && "opacity-50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setLeadId(l.id)}
                    className="block cursor-pointer text-left text-sm font-semibold hover:text-accent-ink"
                  >
                    {l.company}
                  </button>
                  <div className="mt-0.5 text-muted">
                    {l.qty} × {product(l.sku)?.name ?? l.sku}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <b>{short(l.value)}</b>
                    <span className="text-muted">{db.reps.find((r) => r.id === l.rep)?.name.split(" ")[0]}</span>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <p className="text-xs text-muted">Drag a card to another stage, or open it and change the stage.</p>

      {leadId && <LeadModal leadId={leadId} onClose={() => setLeadId(null)} />}
      {newOpen && <NewLeadModal onClose={() => setNewOpen(false)} />}
    </>
  );
}
