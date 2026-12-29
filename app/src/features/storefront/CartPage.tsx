import { Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { removeFromCart, setCartQty } from "../../lib/cart";
import { config } from "../../lib/config";
import { inr } from "../../lib/format";
import { buttonClass } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ProductVisual } from "../../components/ui/ProductVisual";
import { useCartSummary } from "./useCartSummary";

export function CartPage() {
  const { lines, count, gross, shipping, gst, total } = useCartSummary();
  const remaining = Math.max(0, config.freeShippingAbove - gross);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="mb-6">
        <h1 className="text-[clamp(1.9rem,3.5vw,2.6rem)]">Your cart</h1>
        <p className="mt-1 text-muted">{count > 0 ? `${count} ${count === 1 ? "unit" : "units"} ready to order` : "Nothing here yet."}</p>
      </div>

      {lines.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 px-6 py-14 text-center">
          <ShoppingCart size={28} className="text-muted" />
          <p className="max-w-md text-muted">
            Your cart is empty. Browse the battery range or use the backup sizer to find the right pack for your load.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link to="/shop" className={buttonClass("primary")}>Browse batteries</Link>
            <Link to="/backup-calculator" className={buttonClass()}>Size my backup</Link>
          </div>
        </Card>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
          <Card className="p-0">
            <div className="divide-y divide-line">
              {lines.map(({ sku, qty, product }) => (
                <div key={sku} className="flex flex-wrap gap-4 p-4 sm:flex-nowrap">
                  <Link to={`/shop/${product.slug}`} className="w-24 shrink-0 overflow-hidden rounded-lg border border-line sm:w-32">
                    <ProductVisual product={product} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-muted">{product.cat} · {product.sku}</div>
                    <Link to={`/shop/${product.slug}`} className="text-[17px] font-semibold text-ink no-underline hover:text-accent-ink">
                      {product.name}
                    </Link>
                    <div className="mt-1 text-sm text-muted">{inr(product.price)} each · excl. GST</div>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center rounded-md border border-line">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() => setCartQty(sku, qty - 1)}
                          className="cursor-pointer px-2.5 py-1.5 text-muted hover:text-ink"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() => setCartQty(sku, qty + 1)}
                          className="cursor-pointer px-2.5 py-1.5 text-muted hover:text-ink"
                        >
                          <Plus size={14} />
                        </button>
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(sku)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted hover:text-bad"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right font-bold tabular-nums">{inr(qty * product.price)}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-4 py-3">
              <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
                <ArrowLeft size={14} /> Continue shopping
              </Link>
            </div>
          </Card>

          <Card className="lg:sticky lg:top-24">
            <h2 className="mb-3 text-lg">Order summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{inr(gross)}</span></div>
              <div className="flex justify-between">
                <span>GST ({Math.round(config.gstRate * 100)}%)</span>
                <span className="tabular-nums">{inr(gst)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums">{shipping === 0 ? "Free" : inr(shipping)}</span>
              </div>
              {remaining > 0 ? (
                <p className="rounded-md bg-raise px-3 py-2 text-xs text-muted">
                  Add <b className="text-ink">{inr(remaining)}</b> more for free shipping.
                </p>
              ) : (
                <p className="rounded-md bg-raise px-3 py-2 text-xs text-muted">Free shipping unlocked.</p>
              )}
              <div className="flex justify-between border-t border-line pt-2.5 text-lg font-bold">
                <span>Total</span>
                <span className="tabular-nums">{inr(total)}</span>
              </div>
            </div>
            <Link to="/checkout" className={buttonClass("primary", "md", "mt-4 w-full")}>
              Proceed to checkout
            </Link>
            <p className="mt-3 text-xs text-muted">
              Demo checkout — no real payment is taken. Prices include sample GST at {Math.round(config.gstRate * 100)}%.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
