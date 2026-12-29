import { useSyncExternalStore } from "react";
import { getDb, subscribe } from "../lib/store";
import type { DB } from "../lib/types";

export function useDb(): DB {
  return useSyncExternalStore(subscribe, getDb, getDb);
}
