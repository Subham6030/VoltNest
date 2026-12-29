import type { ReactNode } from "react";
import { dealer } from "../../lib/store";
import { Field } from "../../components/ui/Field";
import { useDb } from "../../hooks/useDb";
import { useDealerPortal } from "./DealerPortalLayout";

export function DealerHead({ title, extra }: { title: string; extra?: ReactNode }) {
  const db = useDb();
  const { me, setMe } = useDealerPortal();
  const d = dealer(me);

  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[1.65rem]">{title}</h1>
        <div className="text-muted">
          {d?.name}, {d?.city}. {d?.tier} {d?.type.toLowerCase()}.
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {extra}
        <Field label="Demo sign-in as" className="min-w-[220px]">
          <select value={me} onChange={(e) => setMe(e.target.value)} className="input py-1.5">
            {db.dealers.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>
        </Field>
      </div>
    </div>
  );
}
