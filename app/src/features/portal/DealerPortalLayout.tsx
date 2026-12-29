import { createContext, useContext, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { PortalShell, type NavItem } from "../../components/layout/PortalShell";
import { useAuth } from "../../hooks/useAuth";

interface DealerCtx {
  me: string;
  setMe: (id: string) => void;
  cart: Record<string, number>;
  setCart: Dispatch<SetStateAction<Record<string, number>>>;
}

const DealerContext = createContext<DealerCtx | null>(null);

export function useDealerPortal() {
  const ctx = useContext(DealerContext);
  if (!ctx) throw new Error("useDealerPortal must be used inside DealerPortalLayout");
  return ctx;
}

const nav: NavItem[] = [
  { to: "/portal", label: "Overview", end: true },
  { to: "/portal/order", label: "Place order" },
  { to: "/portal/orders", label: "My orders" },
  { to: "/portal/warranty", label: "Warranty" },
  { to: "/portal/prices", label: "Price list" },
];

function initialDealer(authDealerId?: string) {
  if (authDealerId) return authDealerId;
  try {
    const saved = sessionStorage.getItem("vn-dealer");
    if (saved) return saved;
  } catch {
    /* ignore */
  }
  return "D101";
}

export function DealerPortalLayout() {
  const session = useAuth();
  const authDealerId = session?.role === "dealer" ? session.id : undefined;
  const [me, setMeState] = useState(() => initialDealer(authDealerId));
  const [cart, setCart] = useState<Record<string, number>>({});

  useEffect(() => {
    if (authDealerId && authDealerId !== me) {
      setMeState(authDealerId);
      setCart({});
    }
  }, [authDealerId, me]);

  const setMe = (id: string) => {
    setMeState(id);
    setCart({});
    try {
      sessionStorage.setItem("vn-dealer", id);
    } catch {
      /* ignore */
    }
  };

  return (
    <DealerContext.Provider value={{ me, setMe, cart, setCart }}>
      <PortalShell name="Dealer portal" nav={nav} />
    </DealerContext.Provider>
  );
}
