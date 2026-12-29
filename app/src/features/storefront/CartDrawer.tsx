import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { setCartQty, removeFromCart } from "../../lib/cart";
import { config } from "../../lib/config";
import { inr } from "../../lib/format";
import { Button, buttonClass } from "../../components/ui/Button";
import { ProductVisual } from "../../components/ui/ProductVisual";
import { useCartSummary } from "./useCartSummary";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, count, gross, shipping, gst, total } = useCartSummary();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg">
            <ShoppingCart size={18} /> Your cart {count > 0 && <span className="text-muted">({count})</span>}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close cart" className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-raise hover:text-ink">
            <X size={18} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-muted">Your cart is empty. Find the right battery for your home, vehicle or site.</p>
            <Link to="/shop" onClick={onClose} className={buttonClass("primary")}>
              Browse batteries
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {lines.map(({ sku, qty, product }) => (
                <div key={sku} className="flex gap-3 border-b border-line pb-4 last:border-b-0">
                  <div className="w-20 shrink-0 overflow-hidden rounded-lg border border-line">
                    <ProductVisual product={product} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/shop/${product.slug}`} onClick={onClose} className="font-semibold text-ink no-underline hover:text-accent-ink">
                      {product.name}
                    </Link>
                    <div className="text-xs text-muted">{product.sku}</div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-md border border-line">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name}`}
                          className="cursor-pointer px-2 py-1 text-muted hover:text-ink"
                          onClick={() => setCartQty(sku, qty - 1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-7 text-center text-sm tabular-nums">{qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name}`}
                          className="cursor-pointer px-2 py-1 text-muted hover:text-ink"
                          onClick={() => setCartQty(sku, qty + 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </span>
                      <b className="tabular-nums">{inr(qty * product.price)}</b>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${product.name}`}
                    className="h-fit cursor-pointer rounded-md p-1 text-muted hover:bg-raise hover:text-bad"
                    onClick={() => removeFromCart(sku)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <footer className="space-y-3 border-t border-line px-5 py-4">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{inr(gross)}</span></div>
                <div className="flex justify-between">
                  <span>GST ({Math.round(config.gstRate * 100)}%)</span>
                  <span className="tabular-nums">{inr(gst)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="tabular-nums">{shipping === 0 ? "Free" : inr(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
                  <span>Total</span><span className="tabular-nums">{inr(total)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link to="/cart" onClick={onClose} className={buttonClass()}>
                  View cart
                </Link>
                <Link to="/checkout" onClick={onClose} className={buttonClass("primary")}>
                  Checkout
                </Link>
              </div>
              <Button variant="ghost" size="sm" className="w-full" onClick={onClose}>
                Continue shopping
              </Button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
