import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck, Store } from "lucide-react";
import {
  DEMO_ADMIN_ACCOUNTS,
  DEMO_DEALER_ACCOUNTS,
  signInAdmin,
  signInDealer,
  type AuthRole,
} from "../../lib/auth";
import { cn } from "../../lib/cn";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Field } from "../../components/ui/Field";
import { Logo } from "../../components/ui/Logo";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { useToast } from "../../components/ui/Toast";

export function SignInPage({ defaultTab = "admin" }: { defaultTab?: AuthRole }) {
  const session = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [tab, setTab] = useState<AuthRole>(defaultTab);
  const [identifier, setIdentifier] = useState(
    defaultTab === "admin" ? DEMO_ADMIN_ACCOUNTS[0].email : DEMO_DEALER_ACCOUNTS[0].email,
  );
  const [password, setPassword] = useState(
    defaultTab === "admin" ? DEMO_ADMIN_ACCOUNTS[0].password : DEMO_DEALER_ACCOUNTS[0].password,
  );
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const stateFrom = (location.state as { from?: string } | null)?.from;

  if (session?.role === tab) {
    const target = stateFrom || (tab === "admin" ? "/admin" : "/portal");
    return <Navigate to={target} replace />;
  }

  const switchTab = (next: AuthRole) => {
    setTab(next);
    setError("");
    if (next === "admin") {
      setIdentifier(DEMO_ADMIN_ACCOUNTS[0].email);
      setPassword(DEMO_ADMIN_ACCOUNTS[0].password);
    } else {
      setIdentifier(DEMO_DEALER_ACCOUNTS[0].email);
      setPassword(DEMO_DEALER_ACCOUNTS[0].password);
    }
  };

  const completeSignIn = (emailOrId: string, pass: string, role: AuthRole) => {
    const res = role === "admin" ? signInAdmin(emailOrId, pass) : signInDealer(emailOrId, pass);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError("");
    toast(`Signed in as ${res.session.name}`);
    const fallback = role === "admin" ? "/admin" : "/portal";
    const destination =
      stateFrom && ((role === "admin" && stateFrom.startsWith("/admin")) || (role === "dealer" && stateFrom.startsWith("/portal")))
        ? stateFrom
        : fallback;
    navigate(destination, { replace: true });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    completeSignIn(identifier, password, tab);
  };

  const demoList = tab === "admin" ? DEMO_ADMIN_ACCOUNTS : DEMO_DEALER_ACCOUNTS;

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[960px] items-center justify-between px-5 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-muted no-underline hover:bg-raise hover:text-ink"
            >
              <ArrowLeft size={14} /> Storefront
            </Link>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[960px] flex-1 items-center justify-center px-5 py-10">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Card className="p-6 sm:p-8">
            <div className="mb-5">
              <h1 className="text-[1.65rem]">Sign in to VoltNest</h1>
              <p className="mt-1 text-sm text-muted">
                {tab === "admin"
                  ? "Access the unified Admin Panel for CRM, sales, inventory, and orders."
                  : "Access the Dealer Portal for wholesale tier pricing, orders, and warranty."}
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg border border-line bg-bg p-1" role="tablist" aria-label="Portal type">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "admin"}
                onClick={() => switchTab("admin")}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  tab === "admin" ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink",
                )}
              >
                <ShieldCheck size={16} /> Admin Panel
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "dealer"}
                onClick={() => switchTab("dealer")}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  tab === "dealer" ? "bg-surface text-ink shadow-xs" : "text-muted hover:text-ink",
                )}
              >
                <Store size={16} /> Dealer Portal
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <Field label={tab === "admin" ? "Admin email" : "Dealer email or ID"}>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={tab === "admin" ? "admin@voltnest.example" : "dealer@voltnest.example or D101"}
                  className="input"
                  autoComplete="username"
                />
              </Field>

              <Field label="Password">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="input pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>

              {error ? (
                <div role="alert" className="rounded-md border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">
                  {error}
                </div>
              ) : null}

              <Button type="submit" variant="primary" className="w-full justify-center py-2.5">
                <Lock size={15} />
                {tab === "admin" ? "Sign in to Admin Panel" : "Sign in to Dealer Portal"}
              </Button>
            </form>
          </Card>

          <Card className="flex flex-col justify-between gap-4 bg-surface p-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <KeyRound size={16} className="text-accent-ink" />
                Demo login credentials
              </div>
              <p className="mt-1 text-xs text-muted">
                Click any demo account below to fill the form or sign in immediately.
              </p>

              <div className="mt-4 space-y-3">
                {demoList.map((acct) => (
                  <div key={acct.id} className="rounded-lg border border-line bg-bg p-3 text-sm">
                    <div className="font-semibold text-ink">{acct.name}</div>
                    <div className="text-xs text-muted">{acct.subtitle}</div>
                    <div className="mt-2 space-y-0.5 font-mono text-xs text-ink">
                      <div>Email: {acct.email}</div>
                      <div>Password: {acct.password}</div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setIdentifier(acct.email);
                          setPassword(acct.password);
                          setError("");
                        }}
                      >
                        Fill
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => completeSignIn(acct.email, acct.password, tab)}
                      >
                        Quick sign in
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-line pt-3 text-xs text-muted">
              {tab === "dealer"
                ? "Tip: Any seeded dealer ID (D101–D106) also works with password dealer123."
                : "Admin Panel combines CRM & Sales with Inventory & Orders in a single workspace."}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
