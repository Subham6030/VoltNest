import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, ShoppingCart, X } from "lucide-react";
import { config } from "../../lib/config";
import { cn } from "../../lib/cn";
import { buttonClass } from "../../components/ui/Button";
import { Logo } from "../../components/ui/Logo";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { CartDrawer } from "./CartDrawer";
import { StoreUIContext } from "./StoreContext";
import { useCartSummary } from "./useCartSummary";

const links = [
  { to: "/shop", label: "Shop" },
  { to: "/backup-calculator", label: "Backup sizer" },
  { to: "/dealers", label: "Find a dealer" },
  { to: "/track", label: "Track order" },
  { to: "/contact", label: "Get a quote" },
  { to: "/careers", label: "Careers" },
];

function navClass({ isActive }: { isActive: boolean }) {
  return cn("text-[15px] text-ink no-underline hover:text-accent-ink", isActive && "font-semibold text-accent-ink");
}

export function StoreLayout() {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useCartSummary();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setCartOpen(false);
  }, [location.pathname]);

  return (
    <StoreUIContext.Provider value={{ openCart: () => setCartOpen(true) }}>
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
          <div className="mx-auto flex min-h-[62px] max-w-[1160px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2.5">
            <Logo />
            <nav className="hidden items-center gap-5 md:flex" aria-label="Store">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={navClass}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Open cart, ${count} items`}
                className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[13px] font-medium hover:border-accent-ink"
              >
                <ShoppingCart size={16} />
                <span className="hidden sm:inline">Cart</span>
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-on-accent">
                    {count}
                  </span>
                )}
              </button>
              <ThemeToggle compact />
              <Link to="/portal" className={cn(buttonClass("primary", "sm"), "hidden sm:inline-flex")}>
                Dealer sign in
              </Link>
              <button
                type="button"
                className="cursor-pointer rounded-md border border-line p-1.5 md:hidden"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
          {menuOpen && (
            <nav className="border-t border-line px-5 py-3 md:hidden" aria-label="Mobile store">
              <div className="mx-auto flex max-w-[1160px] flex-col gap-1">
                {links.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    className={({ isActive }) =>
                      cn("rounded-md px-2 py-2 no-underline hover:bg-raise", isActive ? "font-semibold text-accent-ink" : "text-ink")
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
                <Link to="/portal" className="rounded-md px-2 py-2 font-semibold text-accent-ink no-underline hover:bg-raise">
                  Dealer sign in
                </Link>
              </div>
            </nav>
          )}
        </header>

        <main className="flex-1">
          <Outlet />
        </main>

        <footer className="border-t border-line py-8 text-[13px] text-muted">
          <div className="mx-auto max-w-[1160px] px-5">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-xl">
                <Logo />
                <p className="mt-2">
                  {config.legal}, {config.city}. {config.email}, {config.phone}
                  <br />
                  Demo storefront. All companies, people, prices and figures are fictional sample data.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-10 gap-y-2">
                <div className="flex flex-col gap-1.5">
                  <span className="font-semibold text-ink">Store</span>
                  <Link to="/shop" className="no-underline hover:text-accent-ink">Batteries</Link>
                  <Link to="/backup-calculator" className="no-underline hover:text-accent-ink">Backup sizer</Link>
                  <Link to="/dealers" className="no-underline hover:text-accent-ink">Find a dealer</Link>
                  <Link to="/track" className="no-underline hover:text-accent-ink">Track order</Link>
                  <Link to="/careers" className="no-underline hover:text-accent-ink">Careers</Link>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-semibold text-ink">Portals</span>
                  <Link to="/admin" className="no-underline hover:text-accent-ink">Admin panel</Link>
                  <Link to="/portal" className="no-underline hover:text-accent-ink">Dealer portal</Link>
                  <Link to="/login" className="no-underline hover:text-accent-ink">Sign in</Link>
                </div>
              </div>
            </div>
            <p className="mt-6 border-t border-line pt-4 text-xs">
              Demo only. No real payments are taken and no orders are shipped. Verify specifications, warranty and prices before selling.
            </p>
          </div>
        </footer>

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </div>
    </StoreUIContext.Provider>
  );
}
