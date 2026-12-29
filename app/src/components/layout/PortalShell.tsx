import { NavLink, Outlet } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { cn } from "../../lib/cn";
import { resetDb } from "../../lib/store";
import { Button } from "../../components/ui/Button";
import { Logo } from "../../components/ui/Logo";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { useToast } from "../../components/ui/Toast";

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

const portalLinks = [
  { to: "/", label: "Storefront" },
  { to: "/crm", label: "CRM and sales" },
  { to: "/portal", label: "Dealer portal" },
  { to: "/erp", label: "Inventory and orders" },
];

export function PortalShell({ name, nav }: { name: string; nav: NavItem[] }) {
  const toast = useToast();

  const onReset = () => {
    if (window.confirm("Discard your changes and restore the sample data?")) {
      resetDb();
      toast("Sample data restored");
    }
  };

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-1 border-b border-line bg-surface p-3 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0">
        <Logo className="mx-2 mt-1" />
        <div className="mx-2 mb-3 text-[13px] text-muted">{name}</div>

        <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible" aria-label={name}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "rounded-md border-l-[3px] px-2.5 py-2 text-[15px] whitespace-nowrap text-ink no-underline hover:bg-raise",
                  isActive ? "border-accent bg-raise font-semibold" : "border-transparent",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-[13px] lg:mt-auto lg:flex-col lg:items-stretch lg:border-t-0 lg:pt-0">
          {portalLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className="px-2 py-1 text-accent-ink no-underline hover:underline"
            >
              {l.label}
            </NavLink>
          ))}
          <ThemeToggle className="justify-start" />
          <Button size="sm" onClick={onReset} className="justify-start">
            <RotateCcw size={14} /> Reset sample data
          </Button>
        </div>
      </aside>

      <main className="min-w-0 px-4 pt-5 pb-16 sm:px-6 lg:px-8">
        <div className="w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
