import { config } from "../../lib/config";
import { shippingFor } from "../../lib/store";
import { useCart } from "../../hooks/useCart";
import { useDb } from "../../hooks/useDb";
import type { Product } from "../../lib/types";

export interface CartLine {
  sku: string;
  qty: number;
  product: Product;
}

export function useCartSummary() {
  const cart = useCart();
  const db = useDb();
  const lines: CartLine[] = Object.entries(cart)
    .map(([sku, qty]) => {
      const product = db.products.find((p) => p.sku === sku);
      return product ? { sku, qty, product } : null;
    })
    .filter((x): x is CartLine => x !== null);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const gross = lines.reduce((s, l) => s + l.qty * l.product.price, 0);
  const shipping = gross > 0 ? shippingFor(gross) : 0;
  const gst = Math.round(gross * config.gstRate);
  const total = gross + gst + shipping;
  return { lines, count, gross, shipping, gst, total };
}
