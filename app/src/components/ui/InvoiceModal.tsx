import { Printer } from "lucide-react";
import { config } from "../../lib/config";
import { date, inr } from "../../lib/format";
import { product, totals } from "../../lib/store";
import type { Order, OrderLine } from "../../lib/types";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Table, Td } from "./Table";

export type InvoiceDoc = Pick<Order, "id" | "date" | "customer" | "lines" | "discount" | "shipping" | "paymentMethod" | "shipTo"> & {
  paid?: boolean;
};

export function InvoiceModal({ doc, title = "Tax invoice (demo)", onClose }: { doc: InvoiceDoc; title?: string; onClose: () => void }) {
  const t = totals(doc);
  return (
    <Modal title={title} onClose={onClose} wide>
      <div className="print-area">
        <p className="mt-4 mb-2 text-sm text-muted">
          {config.legal}, {config.city}
        </p>
        <div className="mb-3 flex flex-wrap justify-between gap-4 text-sm">
          <div>
            <b className="text-base">{doc.id}</b>
            <div>Dated {date(doc.date)}</div>
            <div>Billed to {doc.customer}</div>
          </div>
          {doc.shipTo ? (
            <div className="text-muted">
              <b className="text-ink">Ship to</b>
              <div>{doc.shipTo.line1}{doc.shipTo.line2 ? ", " + doc.shipTo.line2 : ""}</div>
              <div>{doc.shipTo.city}, {doc.shipTo.state} {doc.shipTo.pincode}</div>
            </div>
          ) : null}
        </div>
        <Table
          heads={["Item", "#Qty", "#Rate", "#Amount"]}
          rows={doc.lines.map((l: OrderLine) => [
            <Td key="item">
              {product(l.sku)?.name ?? l.sku}
              <div className="text-xs text-muted">{l.sku}</div>
            </Td>,
            <Td key="qty" num>{l.qty}</Td>,
            <Td key="rate" num>{inr(l.price)}</Td>,
            <Td key="amt" num>{inr(l.qty * l.price)}</Td>,
          ])}
        />
        <div className="mt-4 ml-auto w-full max-w-xs text-sm">
          <div className="flex justify-between py-0.5"><span>Subtotal</span><span>{inr(t.gross)}</span></div>
          {(doc.discount || 0) > 0 && (
            <div className="flex justify-between py-0.5">
              <span>Discount ({Math.round((doc.discount || 0) * 100)}%)</span>
              <span>−{inr(t.discount)}</span>
            </div>
          )}
          <div className="flex justify-between py-0.5"><span>GST ({Math.round(config.gstRate * 100)}%)</span><span>{inr(t.gst)}</span></div>
          {t.shipping > 0 && <div className="flex justify-between py-0.5"><span>Shipping</span><span>{inr(t.shipping)}</span></div>}
          <div className="mt-1 flex justify-between border-t border-line pt-1 text-base font-bold"><span>Total</span><span>{inr(t.total)}</span></div>
          {doc.paymentMethod ? (
            <div className="mt-2 text-xs text-muted">Payment: {doc.paymentMethod} — {doc.paid ? "received (demo)" : "due on delivery"}</div>
          ) : null}
        </div>
      </div>
      <div className="no-print mt-5 flex gap-2.5">
        <Button variant="primary" onClick={() => window.print()}>
          <Printer size={15} /> Print or save as PDF
        </Button>
      </div>
    </Modal>
  );
}
