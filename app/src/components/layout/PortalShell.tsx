import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut, RotateCcw } from "lucide-react";
import { cn } from "../../lib/cn";
import { signOut } from "../../lib/auth";
import { resetDb } from "../../lib/store";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/Button";
import { Logo } from "../../components/ui/Logo";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { useToast } from "../../components/ui/Toast";

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

const portalLinks = [
  { to: "/", label: "Storefront" },
  { to: "/admin", label: "Admin panel" },
  { to: "/portal", label: "Dealer portal" },
];

export function PortalShell({
  name,
  nav,
  groups,
}: {
  name: string;
  nav?: NavItem[];
  groups?: NavGroup[];
}) {
  const toast = useToast();
  const navigate = useNavigate();
  const session = useAuth();

  const sections: NavGroup[] = groups ?? (nav ? [{ items: nav }] : []);

  const onReset = () => {
    if (window.confirm("Discard your changes and restore the sample data?")) {
      resetDb();
      toast("Sample data restored");
    }
  };

  const onSignOut = () => {
    const target = session?.role === "dealer" ? "/portal/login" : "/admin/login";
    signOut();
    toast("Signed out");
    navigate(target, { replace: true });
  };

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-1 border-b border-line bg-surface p-3 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0">
        <Logo className="mx-2 mt-1" />
        <div className="mx-2 mb-2 text-[13px] text-muted">{name}</div>

        <nav className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:gap-4 lg:overflow-visible" aria-label={name}>
          {sections.map((group, idx) => (
            <div key={group.label ?? idx} className="flex gap-1 lg:flex-col">
              {group.label ? (
                <div className="hidden px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase lg:block">
                  {group.label}
                </div>
              ) : null}
              {group.items.map((item) => (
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
            </div>
          ))}
        </nav>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-[13px] lg:mt-auto lg:flex-col lg:items-stretch lg:border-t-0 lg:pt-0">
          {session ? (
            <div className="mx-1 mb-1 rounded-md border border-line bg-bg px-2.5 py-2">
              <div className="truncate text-xs font-semibold text-ink">{session.name}</div>
              <div className="truncate text-[11px] text-muted">{session.subtitle}</div>
            </div>
          ) : null}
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
          {session ? (
            <Button size="sm" onClick={onSignOut} className="justify-start text-muted hover:text-ink">
              <LogOut size={14} /> Sign out
            </Button>
          ) : null}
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
