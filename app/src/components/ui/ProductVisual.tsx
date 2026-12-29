import type { Product } from "../../lib/types";
import { cn } from "../../lib/cn";

const bySku: Record<string, string> = {
  "VN-HB12100": "/images/products/home-backup-1.jpg",
  "VN-HB12150": "/images/products/home-backup-2.jpg",
  "VN-HB25100": "/images/products/home-backup-3.jpg",
  "VN-SR51100": "/images/products/solar-1.jpg",
  "VN-SR51200": "/images/products/solar-2.jpg",
  "VN-ER51105": "/images/products/erickshaw.jpg",
  "VN-EV6030": "/images/products/scooter-1.jpg",
  "VN-EV7240": "/images/products/scooter-2.jpg",
  "VN-TL48100": "/images/products/telecom.jpg",
};

const byCategory: Record<string, string> = {
  "Home backup": "/images/products/home-backup-1.jpg",
  "Solar storage": "/images/products/solar-1.jpg",
  "E-rickshaw": "/images/products/erickshaw.jpg",
  "Two-wheeler": "/images/products/scooter-1.jpg",
  Telecom: "/images/products/telecom.jpg",
};

export function productImage(product: Product): string {
  return bySku[product.sku] ?? byCategory[product.cat] ?? "/images/products/solar-2.jpg";
}

export function ProductVisual({ product, className }: { product: Product; className?: string }) {
  return (
    <img
      src={productImage(product)}
      alt={product.name}
      decoding="async"
      className={cn("block aspect-[4/3] h-auto w-full object-cover", className)}
    />
  );
}
