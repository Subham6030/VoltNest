import { useSyncExternalStore } from "react";
import { getAuthSession, subscribeAuth } from "../lib/auth";

export function useAuth() {
  return useSyncExternalStore(subscribeAuth, getAuthSession, () => null);
}
