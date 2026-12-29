import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Banknote, CreditCard, LockKeyhole, ShoppingBag, Smartphone } from "lucide-react";
import { clearCart } from "../../lib/cart";
import { config } from "../../lib/config";
import { inr } from "../../lib/format";
import { placeOnlineOrder } from "../../lib/store";
import type { PaymentMethod, Region } from "../../lib/types";
import { cn } from "../../lib/cn";
import { Button, buttonClass } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { ProductVisual } from "../../components/ui/ProductVisual";
import { useToast } from "../../components/ui/Toast";
import { useCartSummary } from "./useCartSummary";

const paymentOptions: { value: PaymentMethod; title: string; desc: string; icon: typeof Smartphone }[] = [
  { value: "UPI (demo)", title: "UPI", desc: "Mock payment, marked paid", icon: Smartphone },
  { value: "Card (demo)", title: "Card", desc: "Mock payment, marked paid", icon: CreditCard },
  { value: "Cash on delivery", title: "Cash on delivery", desc: "Pay when it arrives", icon: Banknote },
];

const regions: Region[] = ["West", "North", "South", "East"];

export function CheckoutPage() {
  const { lines, count, gross, shipping, gst, total } = useCartSummary();
  const navigate = useNavigate();
  const toast = useToast();
  const [method, setMethod] = useState<PaymentMethod>("UPI (demo)");

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1160px] px-5 py-14 text-center">
        <ShoppingBag size={30} className="mx-auto text-muted" />
        <h1 className="mt-3 text-2xl">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add a battery to your cart before checking out.</p>
        <Link to="/shop" className={buttonClass("primary", "md", "mt-5")}>Browse batteries</Link>
      </div>
    );
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const { order } = placeOnlineOrder({
        customer: (f.customer || "").trim(),
        email: (f.email || "").trim(),
        phone: (f.phone || "").trim(),
        address: {
          line1: (f.line1 || "").trim(),
          line2: (f.line2 || "").trim() || undefined,
          city: (f.city || "").trim(),
          state: (f.state || "").trim(),
          pincode: (f.pincode || "").trim(),
          region: f.region as Region,
        },
        paymentMethod: method,
        lines: lines.map((l) => ({ sku: l.sku, qty: l.qty })),
        notes: (f.notes || "").trim() || undefined,
      });
      clearCart();
      navigate(`/order/${order.id}`, { state: { justPlaced: true } });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not place order. Try again.");
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-6">
        <h1 className="text-[clamp(1.9rem,3.5vw,2.6rem)]">Checkout</h1>
        <p className="mt-1 text-muted">Guest checkout. Fields marked are required; this is a demo store and no payment is taken.</p>
      </div>

      <form onSubmit={onSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Card>
            <h2 className="mb-4 text-lg">1. Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input name="customer" required maxLength={60} autoComplete="name" className="input" />
              </Field>
              <Field label="Phone">
                <input name="phone" type="tel" required pattern="[0-9+ \-]{8,16}" title="8 to 16 digits" autoComplete="tel" placeholder="+91 98765 43210" className="input" />
              </Field>
              <Field label="Email" className="sm:col-span-2">
                <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@example.com" className="input" />
              </Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg">2. Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Address line 1" className="sm:col-span-2">
                <input name="line1" required maxLength={120} autoComplete="address-line1" placeholder="House / flat, building, street" className="input" />
              </Field>
              <Field label="Address line 2 (optional)" className="sm:col-span-2">
                <input name="line2" maxLength={120} autoComplete="address-line2" placeholder="Landmark, area" className="input" />
              </Field>
              <Field label="City">
                <input name="city" required maxLength={60} autoComplete="address-level2" className="input" />
              </Field>
              <Field label="State">
                <input name="state" required maxLength={60} autoComplete="address-level1" placeholder="e.g. Maharashtra" className="input" />
              </Field>
              <Field label="PIN code">
                <input name="pincode" required pattern="[0-9]{6}" title="6 digit PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" className="input" />
              </Field>
              <Field label="Region (for dispatch)">
                <select name="region" required defaultValue="West" className="input">
                  {regions.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <Field label="Order notes (optional)" className="sm:col-span-2">
                <input name="notes" maxLength={200} placeholder="Installation help, delivery instructions…" className="input" />
              </Field>
            </div>
            <p className="mt-3 text-xs text-muted">Packs ship from the nearest hub: Pune (West), Delhi (North), Bengaluru (South). East ships from Pune.</p>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg">3. Payment</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors",
                      active ? "border-accent bg-raise" : "border-line hover:border-accent-ink/70",
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={active}
                      onChange={() => setMethod(opt.value)}
                      className="mt-1 accent-accent"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-sm font-semibold">
                        <Icon size={15} /> {opt.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{opt.desc}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-lg border border-line bg-raise/60 p-3 text-xs text-muted">
              <LockKeyhole size={14} className="mt-0.5 shrink-0 text-accent-ink" />
              Demo payment only — no money moves. UPI and card orders are marked paid instantly for the demo; cash on
              delivery stays unpaid until ERP records payment.
            </p>
          </Card>
        </div>

        <Card className="lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg">Order summary</h2>
          <div className="space-y-3">
            {lines.map(({ sku, qty, product }) => (
              <div key={sku} className="flex gap-3">
                <span className="w-14 shrink-0 overflow-hidden rounded-md border border-line">
                  <ProductVisual product={product} />
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <div className="font-semibold leading-snug">{product.name}</div>
                  <div className="text-xs text-muted">Qty {qty} · {inr(product.price)} each</div>
                </div>
                <div className="text-sm font-semibold tabular-nums">{inr(qty * product.price)}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal ({count} units)</span><span className="tabular-nums">{inr(gross)}</span></div>
            <div className="flex justify-between"><span>GST ({Math.round(config.gstRate * 100)}%)</span><span className="tabular-nums">{inr(gst)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">{shipping === 0 ? "Free" : inr(shipping)}</span></div>
            <div className="flex justify-between border-t border-line pt-2.5 text-lg font-bold">
              <span>Total</span><span className="tabular-nums">{inr(total)}</span>
            </div>
          </div>
          <Button type="submit" variant="primary" className="mt-4 w-full">
            Place order · {inr(total)}
          </Button>
          <Link to="/cart" className="mt-3 block text-center text-sm font-semibold text-accent-ink">Back to cart</Link>
        </Card>
      </form>
    </div>
  );
}
