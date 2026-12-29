import { date } from "../../lib/format";
import { addClaim, product } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";
import { DealerHead } from "./DealerHead";
import { useDealerPortal } from "./DealerPortalLayout";

export function PortalWarranty() {
  const db = useDb();
  const { me } = useDealerPortal();
  const toast = useToast();
  const mine = db.claims.filter((c) => c.dealerId === me).slice().reverse();

  return (
    <>
      <DealerHead title="Warranty" />

      <Card>
        <h2 className="mb-4 text-lg">Raise a warranty claim</h2>
        <form
          className="grid gap-4 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const claim = addClaim({
              dealerId: me,
              sku: String(f.get("sku") || ""),
              serial: String(f.get("serial") || "").trim(),
              issue: String(f.get("issue") || "").trim(),
            });
            toast(`${claim.id} raised`);
            e.currentTarget.reset();
          }}
        >
          <Field label="Battery">
            <select name="sku" className="input">
              {db.products.map((p) => (
                <option key={p.sku} value={p.sku}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Serial number">
            <input name="serial" required maxLength={30} placeholder="e.g. HB12100-2606-4501" className="input" />
          </Field>
          <Field label="What is wrong?">
            <input name="issue" required maxLength={160} placeholder="Describe the fault" className="input" />
          </Field>
          <div className="sm:col-span-3">
            <Button type="submit" variant="primary">Raise claim</Button>
          </div>
        </form>
      </Card>

      <Card className="mt-4 p-0">
        <Table
          heads={["Claim", "Battery", "Issue", "Raised", "Status"]}
          rows={mine.map((c) => [
            <Td key="id">{c.id}</Td>,
            <Td key="b">
              {product(c.sku)?.name ?? c.sku}
              <div className="text-xs text-muted">{c.serial}</div>
            </Td>,
            <Td key="i">{c.issue}</Td>,
            <Td key="d">{date(c.date)}</Td>,
            <Td key="s"><Badge>{c.status}</Badge></Td>,
          ])}
          empty="No claims raised."
        />
      </Card>
    </>
  );
}
