import { today } from "../../lib/format";
import { addPurchaseOrder, available, incoming, move, onHand, product, saveDb } from "../../lib/store";
import type { Product } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { Field } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

export const suggestedQty = (p: Product) =>
  Math.max(0, Math.ceil(p.reorder * 2 - available(p.sku) - incoming(p.sku)));

export function NewPOModal({ initialSku, onClose }: { initialSku?: string; onClose: () => void }) {
  const db = useDb();
  const toast = useToast();
  const sku = initialSku && db.products.some((p) => p.sku === initialSku) ? initialSku : db.products[0]?.sku;
  const p = sku ? product(sku) : undefined;
  const defaultQty = p ? suggestedQty(p) || p.reorder : 20;

  return (
    <Modal title="New purchase order" onClose={onClose} wide>
      <form
        className="mt-2 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          const po = addPurchaseOrder({
            sku: f.sku,
            qty: Math.max(1, Math.floor(+f.qty || 1)),
            supplier: f.supplier,
            wh: f.wh,
            eta: f.eta,
          });
          toast(`${po.id} created`);
          onClose();
        }}
      >
        <Field label="Battery">
          <select name="sku" defaultValue={sku} className="input">
            {db.products.map((x) => (
              <option key={x.sku} value={x.sku}>{x.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Quantity">
          <input name="qty" type="number" min={1} defaultValue={defaultQty} required className="input" />
        </Field>
        <Field label="Supplier">
          <select name="supplier" defaultValue="Pune plant assembly" className="input">
            <option>Pune plant assembly</option>
            <option>Eastern Cell Imports</option>
          </select>
        </Field>
        <Field label="Deliver to">
          <select name="wh" defaultValue={db.warehouses[0]} className="input">
            {db.warehouses.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </Field>
        <Field label="Expected on">
          <input name="eta" type="date" defaultValue={today()} required className="input" />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary">Create purchase order</Button>
        </div>
      </form>
    </Modal>
  );
}

export function TransferModal({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const toast = useToast();

  return (
    <Modal title="Transfer stock" onClose={onClose} wide>
      <form
        className="mt-2 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          const n = Math.max(1, Math.floor(+f.qty || 1));
          if (f.from === f.to) {
            toast("Choose two different warehouses.");
            return;
          }
          const free = available(f.sku, f.from);
          if (free < n) {
            toast(`Only ${Math.max(0, free)} free at ${f.from}.`);
            return;
          }
          move(f.sku, f.from, -n, "Transfer to " + f.to);
          move(f.sku, f.to, n, "Transfer from " + f.from);
          saveDb();
          toast(`Moved ${n} units to ${f.to}`);
          onClose();
        }}
      >
        <Field label="Battery">
          <select name="sku" defaultValue={db.products[0]?.sku} className="input">
            {db.products.map((x) => (
              <option key={x.sku} value={x.sku}>{x.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Quantity">
          <input name="qty" type="number" min={1} required className="input" />
        </Field>
        <Field label="From">
          <select name="from" defaultValue={db.warehouses[0]} className="input">
            {db.warehouses.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </Field>
        <Field label="To">
          <select name="to" defaultValue={db.warehouses[1]} className="input">
            {db.warehouses.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary">Transfer</Button>
        </div>
      </form>
    </Modal>
  );
}

export function AdjustModal({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const toast = useToast();

  return (
    <Modal title="Adjust stock" onClose={onClose} wide>
      <form
        className="mt-2 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          const sku = f.sku;
          const wh = f.wh;
          const n = Math.trunc(+f.qty || 0);
          if (!n) {
            toast("Enter a non-zero change.");
            return;
          }
          if (onHand(sku, wh) + n < 0) {
            toast("Stock cannot go below zero.");
            return;
          }
          move(sku, wh, n, f.reason);
          saveDb();
          toast("Stock adjusted");
          onClose();
        }}
      >
        <Field label="Battery">
          <select name="sku" defaultValue={db.products[0]?.sku} className="input">
            {db.products.map((x) => (
              <option key={x.sku} value={x.sku}>{x.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Warehouse">
          <select name="wh" defaultValue={db.warehouses[0]} className="input">
            {db.warehouses.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </Field>
        <Field label="Change (use minus to remove)">
          <input name="qty" type="number" required step={1} className="input" />
        </Field>
        <Field label="Reason">
          <input name="reason" required maxLength={80} placeholder="Cycle count, damage, sample…" className="input" />
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary">Save adjustment</Button>
        </div>
      </form>
    </Modal>
  );
}
