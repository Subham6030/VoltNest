const KEY = "voltnest-v2-cart";

function read(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, number> = {};
    for (const [sku, qty] of Object.entries(parsed)) {
      const n = Math.floor(Number(qty));
      if (n > 0) out[sku] = Math.min(500, n);
    }
    return out;
  } catch {
    return {};
  }
}

let cart: Record<string, number> = read();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: Record<string, number>) {
  cart = { ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    /* ignore */
  }
  emit();
}

export function subscribeCart(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export const getCart = () => cart;

export function addToCart(sku: string, qty = 1) {
  const next = { ...cart };
  next[sku] = Math.min(500, Math.max(0, (next[sku] || 0) + Math.floor(qty)));
  if (next[sku] <= 0) delete next[sku];
  commit(next);
}

export function setCartQty(sku: string, qty: number) {
  const next = { ...cart };
  const n = Math.min(500, Math.max(0, Math.floor(qty) || 0));
  if (n > 0) next[sku] = n;
  else delete next[sku];
  commit(next);
}

export function removeFromCart(sku: string) {
  const next = { ...cart };
  delete next[sku];
  commit(next);
}

export function clearCart() {
  commit({});
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      cart = read();
      emit();
    }
  });
}
