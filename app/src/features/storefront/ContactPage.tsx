import { useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { config } from "../../lib/config";
import { today } from "../../lib/format";
import { addLead, repFor } from "../../lib/store";
import type { Region } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { Card, CardTitle } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

const regions: Region[] = ["West", "North", "South", "East"];

export function ContactPage() {
  const db = useDb();
  const toast = useToast();
  const [params] = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [lastRef, setLastRef] = useState<{ id: string; rep: string } | null>(null);

  const skuParam = params.get("sku");
  const initialSku = skuParam && db.products.some((p) => p.sku === skuParam) ? skuParam : db.products[0]?.sku;
  const initialQty = Math.max(1, Math.min(1000, Math.floor(Number(params.get("qty") || 1))));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const lead = addLead({
      company: (f.company || "").trim(),
      contact: (f.contact || "").trim(),
      phone: (f.phone || "").trim(),
      email: (f.email || "").trim() || undefined,
      city: (f.city || "").trim(),
      region: f.region as Region,
      source: "Website",
      sku: f.sku,
      qty: Math.max(1, Math.floor(+f.qty || 1)),
      rep: repFor(f.region as Region),
      notes: [{ date: today(), text: (f.msg || "").trim() || "Website enquiry" }],
    });
    const repName = db.reps.find((r) => r.id === lead.rep)?.name ?? "our sales team";
    setLastRef({ id: lead.id, rep: repName });
    toast(`Enquiry sent. Reference ${lead.id}, handled by ${repName}.`);
    e.currentTarget.reset();
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-6 max-w-2xl">
        <h1 className="text-[clamp(1.9rem,3.5vw,2.6rem)]">Get a quote</h1>
        <p className="mt-2 text-muted">
          Your enquiry appears in the CRM as a new lead, assigned to the sales rep for your region. No payment is
          collected here.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <Card>
          {lastRef && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-good/50 bg-good/10 p-3 text-sm">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-good" />
              <div>
                <b>Enquiry {lastRef.id} received.</b> {lastRef.rep} will follow up. It now appears under CRM → Leads.
              </div>
            </div>
          )}
          <h2 className="mb-4 text-lg">Tell us what you need</h2>
          <form ref={formRef} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name">
              <input name="contact" required maxLength={60} autoComplete="name" className="input" />
            </Field>
            <Field label="Company or household">
              <input name="company" required maxLength={60} autoComplete="organization" className="input" />
            </Field>
            <Field label="Phone">
              <input name="phone" type="tel" required pattern="[0-9+ \-]{8,16}" title="8 to 16 digits" autoComplete="tel" className="input" />
            </Field>
            <Field label="Email (optional)">
              <input name="email" type="email" maxLength={120} autoComplete="email" className="input" />
            </Field>
            <Field label="City">
              <input name="city" required maxLength={40} autoComplete="address-level2" className="input" />
            </Field>
            <Field label="Region">
              <select name="region" defaultValue="West" className="input">
                {regions.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </Field>
            <Field label="Battery of interest">
              <select name="sku" defaultValue={initialSku} className="input">
                {db.products.map((p) => (
                  <option key={p.sku} value={p.sku}>
                    {p.name} — {p.cat}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quantity">
              <input name="qty" type="number" min={1} max={1000} defaultValue={initialQty} required className="input" />
            </Field>
            <Field label="Anything we should know" className="sm:col-span-2">
              <textarea name="msg" rows={4} maxLength={200} placeholder="Backup hours, installation city, project details…" className="input resize-y" />
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary">Send enquiry</Button>
            </div>
          </form>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle>Talk to us directly</CardTitle>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-2.5"><Phone size={16} className="mt-0.5 shrink-0 text-accent-ink" /> {config.phone}</li>
              <li className="flex gap-2.5"><Mail size={16} className="mt-0.5 shrink-0 text-accent-ink" /> {config.email}</li>
              <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-accent-ink" /> {config.city}</li>
            </ul>
          </Card>

          <Card>
            <CardTitle>What happens next</CardTitle>
            <ol className="space-y-3 text-sm text-muted">
              {[
                "Your enquiry becomes a new lead in the CRM.",
                "It is assigned to the sales rep for your region.",
                "The rep calls or emails to confirm sizing and delivery.",
                "You get a quotation; an accepted quote becomes an order in the ERP.",
              ].map((step, i) => (
                <li key={step} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-raise text-xs font-bold text-ink">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-4 border-t border-line pt-3 text-sm">
              <Link to="/admin/leads" className="font-semibold text-accent-ink">See the CRM leads</Link>
            </div>
          </Card>

          <Card>
            <CardTitle>Regional sales team</CardTitle>
            <ul className="space-y-2 text-sm">
              {db.reps.map((r) => (
                <li key={r.id} className="flex justify-between gap-3">
                  <span>{r.name}</span>
                  <span className="text-muted">{r.region}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
