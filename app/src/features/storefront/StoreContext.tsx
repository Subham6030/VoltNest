import { createContext, useContext } from "react";

export const StoreUIContext = createContext<{ openCart: () => void }>({ openCart: () => {} });

export const useStoreUI = () => useContext(StoreUIContext);
