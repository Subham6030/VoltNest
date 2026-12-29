import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Check, CircleCheck, Copy, MapPin, Package, ReceiptText } from "lucide-react";
import { config } from "../../lib/config";
import { date, gstLabel, inr, orderSteps, today } from "../../lib/format";
import { order as findOrder, product, totals } from "../../lib/store";
import { Badge } from "../../components/ui/Badge";
import { Button, buttonClass } from "../../components/ui/Button";
import { Card, CardTitle } from "../../components/ui/Card";
import { InvoiceModal, type InvoiceDoc } from "../../components/ui/InvoiceModal";
import { ProductVisual } from "../../components/ui/ProductVisual";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";

export function OrderPage() {
  const { id } = useParams();
  useDb();
  const location = useLocation();
  const toast = useToast();
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  const order = id ? findOrder(id) : undefined;
  const justPlaced = Boolean((location.state as { justPlaced?: boolean } | null)?.justPlaced);

  if (!order) {
    return (
      <div className="mx-auto max-w-[1160px] px-5 py-16 text-center">
        <h1 className="text-2xl">Order not found</h1>
        <p className="mt-2 text-muted">We couldn't find an order with that reference in this browser's demo data.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link to="/track" className={buttonClass("primary")}>Track an order</Link>
          <Link to="/shop" className={buttonClass()}>Back to shop</Link>
        </div>
      </div>
    );
  }

  const t = totals(order);
  const currentIdx = orderSteps.indexOf(order.status as (typeof orderSteps)[number]);
  const cancelled = order.status === "Cancelled";

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      {justPlaced && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-good/50 bg-good/10 px-4 py-3">
          <CircleCheck size={20} className="text-good" />
          <div>
            <b>Order placed.</b> Reference <b>{order.id}</b>. A copy is saved in this browser so you can track it any
            time.
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-sm text-muted">{today() === order.date ? "Placed today" : `Placed ${date(order.date)}`}</div>
          <h1 className="mt-1 text-[clamp(1.8rem,3.5vw,2.5rem)]">Order {order.id}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge>{order.status}</Badge>
            <Badge tone={order.paid ? "good" : "warn"}>{order.paid ? "Paid" : order.shipTo ? "Payment due" : "Unpaid"}</Badge>
            {order.channel === "Online store" ? <Badge tone="info">Online store</Badge> : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button onClick={() => setInvoiceOpen(true)}>
            <ReceiptText size={15} /> View invoice
          </Button>
          <Link to="/shop" className={buttonClass()}>Continue shopping</Link>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-6">
          <Card>
            <CardTitle>Progress</CardTitle>
            {cancelled ? (
              <p className="text-sm text-bad">This order was cancelled. Contact us if you have questions.</p>
            ) : (
              <ol className="flex items-start">
                {orderSteps.map((step, i) => {
                  const reached = currentIdx >= i;
                  const active = currentIdx === i;
                  return (
                    <li key={step} className="relative flex flex-1 flex-col items-center text-center">
                      {i > 0 && (
                        <span
                          aria-hidden
                          className={
                            "absolute top-3.5 right-1/2 h-0.5 w-full -translate-y-1/2 " + (reached ? "bg-accent" : "bg-line")
                          }
                        />
                      )}
                      <span
                        className={
                          "relative z-10 flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold " +
                          (reached ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted") +
                          (active ? " ring-2 ring-accent/40 ring-offset-2 ring-offset-surface" : "")
                        }
                      >
                        {reached && !active ? <Check size={14} /> : i + 1}
                      </span>
                      <span className={"mt-2 text-xs font-semibold " + (reached ? "text-ink" : "text-muted")}>{step}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            <p className="mt-4 text-xs text-muted">
              {order.status === "Pending" && "Your order is waiting for confirmation at the warehouse."}
              {order.status === "Confirmed" && "Stock is reserved and the warehouse is preparing your pack."}
              {order.status === "Packed" && "Your order is packed and waiting for pickup."}
              {order.status === "Shipped" && "Your pack has left the warehouse."}
              {order.status === "Delivered" && "Delivered. Check the serial number on the pack against your invoice."}
              {cancelled && "Cancelled orders cannot move further."}
            </p>
          </Card>

          <Card className="p-0">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-lg">Items in this order</h2>
            </div>
            <div className="divide-y divide-line">
              {order.lines.map((l) => {
                const p = product(l.sku);
                return (
                  <div key={l.sku} className="flex items-center gap-4 px-5 py-4">
                    {p && (
                      <Link to={`/shop/${p.slug}`} className="w-16 shrink-0 overflow-hidden rounded-md border border-line">
                        <ProductVisual product={p} />
                      </Link>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{p?.name ?? l.sku}</div>
                      <div className="text-xs text-muted">{l.sku} · Qty {l.qty} × {inr(l.price)}</div>
                    </div>
                    <div className="font-semibold tabular-nums">{inr(l.qty * l.price)}</div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-line px-5 py-4">
              <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{inr(t.gross)}</span></div>
                {t.discount > 0 && (
                  <div className="flex justify-between"><span>Discount</span><span className="tabular-nums">−{inr(t.discount)}</span></div>
                )}
                <div className="flex justify-between"><span>GST ({gstLabel})</span><span className="tabular-nums">{inr(t.gst)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">{t.shipping === 0 ? "Free" : inr(t.shipping)}</span></div>
                <div className="flex justify-between border-t border-line pt-2 text-lg font-bold">
                  <span>Total</span><span className="tabular-nums">{inr(t.total)}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardTitle>Payment</CardTitle>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted">Method</span>
                <span className="text-right font-semibold">{order.paymentMethod ?? "Dealer account"}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted">Status</span>
                <Badge tone={order.paid ? "good" : "warn"}>{order.paid ? "Paid (demo)" : "Due"}</Badge>
              </div>
            </div>
            {!order.paid && (
              <p className="mt-3 rounded-lg bg-raise px-3 py-2 text-xs text-muted">
                Pay in cash when your order is delivered. The ERP team records the payment against {order.id}.
              </p>
            )}
          </Card>

          {order.shipTo ? (
            <Card>
              <CardTitle>Shipping address</CardTitle>
              <div className="flex gap-2.5 text-sm">
                <MapPin size={16} className="mt-0.5 shrink-0 text-accent-ink" />
                <div>
                  <div className="font-semibold">{order.customer}</div>
                  <div className="mt-1 text-muted">
                    {order.shipTo.line1}
                    {order.shipTo.line2 ? `, ${order.shipTo.line2}` : ""}
                    <br />
                    {order.shipTo.city}, {order.shipTo.state} {order.shipTo.pincode}
                    <br />
                    {order.region} region · {order.wh}
                  </div>
                  {order.phone ? <div className="mt-2 text-muted">{order.phone}</div> : null}
                  {order.email ? <div className="text-muted">{order.email}</div> : null}
                </div>
              </div>
            </Card>
          ) : null}

          <Card>
            <CardTitle>Demo order info</CardTitle>
            <div className="space-y-2.5 text-sm text-muted">
              <p>This online order is visible to the sales team in the CRM and to operations in the ERP.</p>
              <p>
                Fulfilment happens in the ERP: confirm → pack → ship → deliver. Stock falls when the order ships.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link to="/admin/orders" className={buttonClass("default", "sm")}>
                  <Package size={14} /> Open in Admin Orders
                </Link>
                <Link to="/admin/leads" className={buttonClass("default", "sm")}>Open in Admin CRM</Link>
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Need help?</CardTitle>
            <p className="text-sm text-muted">
              Call {config.phone} or email {config.email}. Keep your order reference <b className="text-ink">{order.id}</b> handy.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/track" className={buttonClass("default", "sm")}>Track another order</Link>
              <button
                type="button"
                className={buttonClass("default", "sm")}
                onClick={() => {
                  void navigator.clipboard?.writeText(order.id).then(
                    () => toast("Order reference copied"),
                    () => toast(order.id),
                  );
                }}
              >
                <Copy size={13} /> Copy reference
              </button>
            </div>
          </Card>
        </div>
      </div>

      {invoiceOpen && (
        <InvoiceModal doc={order as InvoiceDoc} title="Tax invoice (demo)" onClose={() => setInvoiceOpen(false)} />
      )}
    </div>
  );
}
