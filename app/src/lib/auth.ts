import { getDb } from "./store";

export type AuthRole = "admin" | "dealer";

export interface AuthSession {
  role: AuthRole;
  id: string;
  name: string;
  email: string;
  subtitle: string;
}

export interface DemoAdminAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  subtitle: string;
}

export interface DemoDealerAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  subtitle: string;
}

export const DEMO_ADMIN_ACCOUNTS: DemoAdminAccount[] = [
  {
    id: "ADM-01",
    name: "Vikram Deshmukh",
    email: "admin@voltnest.example",
    password: "admin123",
    subtitle: "Operations & Sales Admin",
  },
  {
    id: "ADM-02",
    name: "Ananya Nair",
    email: "sales@voltnest.example",
    password: "sales123",
    subtitle: "Regional Sales Lead",
  },
];

export const DEMO_DEALER_ACCOUNTS: DemoDealerAccount[] = [
  {
    id: "D101",
    name: "Sunrise Solar & Power",
    email: "dealer@voltnest.example",
    password: "dealer123",
    subtitle: "Platinum Distributor · Pune",
  },
  {
    id: "D102",
    name: "Metro Grid Distributors",
    email: "metro@voltnest.example",
    password: "dealer123",
    subtitle: "Platinum Distributor · Delhi",
  },
];

const SESSION_KEY = "vn-auth-session";
const listeners = new Set<() => void>();

let memorySession: AuthSession | null = null;
let cachedRaw: string | null | undefined;
let cachedSession: AuthSession | null = null;

function hasSessionStorage(): boolean {
  try {
    return typeof sessionStorage !== "undefined";
  } catch {
    return false;
  }
}

function notify() {
  cachedRaw = undefined;
  for (const fn of listeners) fn();
}

export function subscribeAuth(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAuthSession(): AuthSession | null {
  if (!hasSessionStorage()) {
    return memorySession;
  }
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed && (parsed.role === "admin" || parsed.role === "dealer") && parsed.id) {
      cachedSession = parsed;
      return parsed;
    }
  } catch {
    /* ignore */
  }
  cachedSession = null;
  return null;
}

function saveSession(session: AuthSession | null) {
  memorySession = session;
  if (hasSessionStorage()) {
    try {
      if (session) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        if (session.role === "dealer") {
          sessionStorage.setItem("vn-dealer", session.id);
        }
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      /* ignore */
    }
  }
  notify();
}

export function signInAdmin(
  email: string,
  password: string,
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const match = DEMO_ADMIN_ACCOUNTS.find(
    (a) => a.email.toLowerCase() === normalizedEmail && a.password === password,
  );
  if (!match) {
    return { ok: false, error: "Invalid admin email or password. Use the demo credentials below." };
  }
  const session: AuthSession = {
    role: "admin",
    id: match.id,
    name: match.name,
    email: match.email,
    subtitle: match.subtitle,
  };
  saveSession(session);
  return { ok: true, session };
}

export function signInDealer(
  identifier: string,
  password: string,
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const normalized = identifier.trim().toLowerCase();

  const preset = DEMO_DEALER_ACCOUNTS.find(
    (d) =>
      (d.email.toLowerCase() === normalized || d.id.toLowerCase() === normalized) &&
      d.password === password,
  );
  if (preset) {
    const session: AuthSession = {
      role: "dealer",
      id: preset.id,
      name: preset.name,
      email: preset.email,
      subtitle: preset.subtitle,
    };
    saveSession(session);
    return { ok: true, session };
  }

  const seeded = getDb().dealers.find((d) => d.id.toLowerCase() === normalized);
  if (seeded && password === "dealer123") {
    const session: AuthSession = {
      role: "dealer",
      id: seeded.id,
      name: seeded.name,
      email: `${seeded.id.toLowerCase()}@voltnest.example`,
      subtitle: `${seeded.tier} ${seeded.type} · ${seeded.city}`,
    };
    saveSession(session);
    return { ok: true, session };
  }

  return { ok: false, error: "Invalid dealer email/ID or password. Use the demo credentials below." };
}

export function signOut() {
  saveSession(null);
}
