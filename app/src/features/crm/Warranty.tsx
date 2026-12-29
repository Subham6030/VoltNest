import { date } from "../../lib/format";
import { dealer, product, setClaimStatus } from "../../lib/store";
import type { ClaimStatus } from "../../lib/types";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { Table, Td } from "../../components/ui/Table";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

const statuses: ClaimStatus[] = ["Open", "Inspecting", "Replaced", "Rejected"];

export function Warranty() {
  const db = useDb();
  const toast = useToast();

  return (
    <>
      <PageHeader title="Warranty claims" />
      <Card className="p-0">
        <Table
          heads={["Claim", "Dealer", "Battery", "Issue", "Raised", "Status"]}
          rows={db.claims
            .slice()
            .reverse()
            .map((c) => [
              <Td key="id">{c.id}</Td>,
              <Td key="d">{dealer(c.dealerId)?.name ?? c.dealerId}</Td>,
              <Td key="b">
                {product(c.sku)?.name ?? c.sku}
                <div className="text-xs text-muted">{c.serial}</div>
              </Td>,
              <Td key="i">{c.issue}</Td>,
              <Td key="r">{date(c.date)}</Td>,
              <Td key="s">
                <select
                  value={c.status}
                  aria-label={`Status of ${c.id}`}
                  onChange={(e) => {
                    const v = e.target.value as ClaimStatus;
                    setClaimStatus(c.id, v);
                    toast(`${c.id} marked ${v}`);
                  }}
                  className="input w-auto py-1 text-sm"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Td>,
            ])}
          empty="No claims."
        />
      </Card>
    </>
  );
}
