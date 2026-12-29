import { addLead } from "../../lib/store";
import type { Region } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { Field } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

const regions: Region[] = ["West", "North", "South", "East"];

export function NewLeadModal({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const toast = useToast();

  return (
    <Modal title="Add lead" onClose={onClose} wide>
      <form
        className="mt-2 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          const lead = addLead({
            company: f.company.trim(),
            contact: f.contact.trim(),
            phone: f.phone.trim(),
            city: f.city.trim(),
            region: f.region as Region,
            source: f.source,
            sku: f.sku,
            qty: Math.max(1, Math.floor(+f.qty || 1)),
            notes: [{ date: new Date().toISOString().slice(0, 10), text: "Lead added" }],
          });
          onClose();
          toast(`${lead.id} added`);
        }}
      >
        <Field label="Company">
          <input name="company" required maxLength={60} className="input" />
        </Field>
        <Field label="Contact person">
          <input name="contact" required maxLength={60} className="input" />
        </Field>
        <Field label="Phone">
          <input name="phone" required maxLength={20} className="input" />
        </Field>
        <Field label="City">
          <input name="city" required maxLength={40} className="input" />
        </Field>
        <Field label="Region">
          <select name="region" defaultValue="West" className="input">
            {regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </Field>
        <Field label="Source">
          <select name="source" defaultValue="Cold call" className="input">
            {["Cold call", "Referral", "Exhibition", "Dealer referral", "Website"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Battery">
          <select name="sku" defaultValue={db.products[0]?.sku} className="input">
            {db.products.map((p) => (
              <option key={p.sku} value={p.sku}>{p.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Quantity">
          <input name="qty" type="number" min={1} defaultValue={1} required className="input" />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary">Add lead</Button>
        </div>
      </form>
    </Modal>
  );
}
