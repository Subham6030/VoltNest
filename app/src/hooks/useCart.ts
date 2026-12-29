import { useSyncExternalStore } from "react";
import { getCart, subscribeCart } from "../lib/cart";

export function useCart() {
  return useSyncExternalStore(subscribeCart, getCart, getCart);
}
