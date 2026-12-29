import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { addToCart } from "../../lib/cart";
import { inr } from "../../lib/format";
import { available } from "../../lib/store";
import type { Product } from "../../lib/types";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ProductVisual } from "../../components/ui/ProductVisual";
import { useToast } from "../../components/ui/Toast";
import { useDb } from "../../hooks/useDb";
import { useStoreUI } from "./StoreContext";

export function ProductCard({ product }: { product: Product }) {
  useDb();
  const toast = useToast();
  const { openCart } = useStoreUI();
  const free = available(product.sku);
  const stockLabel = free >= 10 ? "In stock" : free > 0 ? "Limited" : "On order";
  const stockTone = free >= 10 ? "good" : free > 0 ? "warn" : "bad";

  const add = () => {
    addToCart(product.sku, 1);
    toast(`${product.name} added to cart`);
    openCart();
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-accent-ink/70">
      <Link to={`/shop/${product.slug}`} className="group relative block overflow-hidden border-b border-line" aria-label={`View ${product.name}`}>
        <ProductVisual product={product} className="transition-transform duration-500 group-hover:scale-[1.04]" />
        {product.badge ? (
          <span className="absolute top-3 left-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-on-accent">
            {product.badge}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span>{product.cat}</span>
          <Badge tone={stockTone}>{stockLabel}</Badge>
        </div>
        <h3 className="mt-2 text-[1.05rem]">
          <Link to={`/shop/${product.slug}`} className="text-ink no-underline hover:text-accent-ink">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{product.use}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span>{product.kwh} kWh</span>
          <span>{product.cycles.toLocaleString("en-IN")} cycles</span>
          <span>{product.warranty}-yr warranty</span>
        </div>
        <div className="mt-4 flex items-end justify-between gap-2 border-t border-line pt-3">
          <div>
            <div className="text-lg font-bold tabular-nums">{inr(product.price)}</div>
            <div className="text-[11px] text-muted">excl. GST</div>
          </div>
          <Button variant="primary" size="sm" onClick={add}>
            <ShoppingCart size={14} /> Add to cart
          </Button>
        </div>
      </div>
    </article>
  );
}
