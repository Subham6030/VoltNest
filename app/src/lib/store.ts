import { config } from "./config";
import { daysAgo, today } from "./format";
import { seed } from "./seed";
import type {
  Address,
  ApplicationStage,
  Claim,
  ClaimStatus,
  DB,
  Dealer,
  JobApplication,
  JobPosting,
  JobStatus,
  JobType,
  Lead,
  LeadStage,
  Note,
  Order,
  OrderChannel,
  OrderLine,
  PaymentMethod,
  Product,
  PurchaseOrder,
  Region,
  Rep,
  Totals,
} from "./types";

const KEY = "voltnest-v2";

function readStored(): DB | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as DB;
    if (s && s.v === 2 && Array.isArray(s.products) && Array.isArray(s.orders)) {
      if (!Array.isArray(s.jobs) || !Array.isArray(s.applications)) {
        const defaults = seed();
        s.jobs = Array.isArray(s.jobs) ? s.jobs : defaults.jobs;
        s.applications = Array.isArray(s.applications) ? s.applications : defaults.applications;
      }
      return s;
    }
  } catch {
    /* ignore corrupt or unavailable storage */
  }
  return null;
}

let db: DB = readStored() ?? seed();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage can be full or disabled */
  }
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getDb(): DB {
  return db;
}

export function saveDb() {
  db = { ...db };
  persist();
  emit();
}

export function reloadDb() {
  const stored = readStored();
  if (stored) {
    db = stored;
    emit();
  }
}

export function resetDb() {
  db = seed();
  persist();
  emit();
}

export function initStorageSync() {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) reloadDb();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

export const product = (sku: string): Product | undefined => db.products.find((p) => p.sku === sku);
export const productBySlug = (slug: string): Product | undefined => db.products.find((p) => p.slug === slug);
export const dealer = (id: string): Dealer | undefined => db.dealers.find((d) => d.id === id);
export const rep = (id: string): Rep | undefined => db.reps.find((r) => r.id === id);
export const order = (id: string): Order | undefined => db.orders.find((o) => o.id === id);

export const nextId = (list: { id: string }[], prefix: string, start: number) =>
  prefix + (list.reduce((m, x) => Math.max(m, +x.id.split("-")[1] || 0), start) + 1);

export function totals(o: Pick<Order, "lines" | "discount" | "shipping">): Totals {
  const gross = o.lines.reduce((s, l) => s + l.qty * l.price, 0);
  const discount = Math.round(gross * (o.discount || 0));
  const taxable = gross - discount;
  const gst = Math.round(taxable * config.gstRate);
  const shipping = o.shipping ?? 0;
  return { gross, discount, taxable, gst, shipping, total: taxable + gst + shipping };
}

export const liveOrders = () => db.orders.filter((o) => o.status !== "Cancelled");

export const onHand = (sku: string, wh?: string) =>
  wh ? db.stock[sku]?.[wh] ?? 0 : Object.values(db.stock[sku] ?? {}).reduce((a, b) => a + b, 0);

export const reserved = (sku: string, wh?: string) =>
  db.orders
    .filter((o) => (o.status === "Confirmed" || o.status === "Packed") && (!wh || o.wh === wh))
    .reduce((s, o) => s + o.lines.filter((l) => l.sku === sku).reduce((a, l) => a + l.qty, 0), 0);

export const available = (sku: string, wh?: string) => onHand(sku, wh) - reserved(sku, wh);

export const incoming = (sku: string) =>
  db.purchaseOrders.filter((p) => p.sku === sku && p.status === "Ordered").reduce((s, p) => s + p.qty, 0);

export const dailySales = (sku: string) =>
  liveOrders()
    .filter((o) => daysAgo(o.date) < 90)
    .reduce((s, o) => s + o.lines.filter((l) => l.sku === sku).reduce((a, l) => a + l.qty, 0), 0) / 90;

export const isLow = (sku: string) => available(sku) < (product(sku)?.reorder ?? 0);

export const coverDays = (sku: string) => {
  const d = dailySales(sku);
  return d ? Math.max(0, Math.round(available(sku) / d)) + " days" : "No sales";
};

export const outstanding = (dealerId: string) =>
  liveOrders()
    .filter((o) => o.dealerId === dealerId && !o.paid)
    .reduce((s, o) => s + totals(o).total, 0);

export const shippingFor = (gross: number) => (gross >= config.freeShippingAbove ? 0 : config.shippingFlat);

export function move(sku: string, wh: string, qty: number, reason: string) {
  db.stock[sku][wh] += qty;
  db.movements.unshift({ date: today(), sku, wh, qty, reason });
}

export const repFor = (region: Region) => (db.reps.find((r) => r.region === region) ?? db.reps[0]).id;

export const whFor = (region: Region) =>
  ({ North: "Delhi depot", South: "Bengaluru depot" } as Record<string, string>)[region] || "Pune plant";

export interface PlaceOrderInput {
  dealerId?: string | null;
  customer: string;
  region: Region;
  rep: string;
  source: string;
  channel?: OrderChannel;
  wh: string;
  lines: OrderLine[];
  discount: number;
  shipping?: number;
}

export function placeOrder(input: PlaceOrderInput): Order {
  const o: Order = {
    id: nextId(db.orders, "SO-", 1000),
    date: today(),
    dealerId: input.dealerId ?? null,
    customer: input.customer,
    region: input.region,
    rep: input.rep,
    source: input.source,
    channel: input.channel ?? (input.source.startsWith("CRM") ? "CRM" : "Dealer portal"),
    wh: input.wh,
    lines: input.lines,
    discount: input.discount,
    shipping: input.shipping ?? 0,
    status: "Pending",
    paid: false,
  };
  db.orders.push(o);
  saveDb();
  return o;
}

export interface OnlineOrderInput {
  customer: string;
  email: string;
  phone: string;
  address: Address;
  paymentMethod: PaymentMethod;
  lines: { sku: string; qty: number }[];
  notes?: string;
}

export interface OnlineOrderResult {
  order: Order;
  lead: Lead;
}

export function placeOnlineOrder(input: OnlineOrderInput): OnlineOrderResult {
  const lines: OrderLine[] = [];
  for (const item of input.lines) {
    const p = product(item.sku);
    const qty = Math.floor(item.qty);
    if (!p || qty <= 0) continue;
    lines.push({ sku: p.sku, qty, price: p.price });
  }
  if (!lines.length) throw new Error("Your cart is empty.");

  const gross = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const shipping = shippingFor(gross);
  const region = input.address.region;
  const repId = repFor(region);
  const orderId = nextId(db.orders, "SO-", 1000);
  const leadId = nextId(db.leads, "L-", 500);

  const o: Order = {
    id: orderId,
    date: today(),
    dealerId: null,
    customer: input.customer,
    region,
    rep: repId,
    source: "Online store",
    channel: "Online store",
    wh: whFor(region),
    lines,
    discount: 0,
    shipping,
    status: "Pending",
    paid: input.paymentMethod !== "Cash on delivery",
    email: input.email,
    phone: input.phone,
    shipTo: input.address,
    paymentMethod: input.paymentMethod,
    leadId,
  };
  db.orders.push(o);

  const qty = lines.reduce((s, l) => s + l.qty, 0);
  const lead: Lead = {
    id: leadId,
    company: input.customer,
    contact: input.customer,
    phone: input.phone,
    email: input.email,
    city: input.address.city,
    region,
    source: "Online store",
    sku: lines[0].sku,
    qty,
    value: gross,
    rep: repId,
    stage: "Won",
    created: today(),
    followUp: "",
    notes: [
      {
        date: today(),
        text: `Online order ${orderId} placed (${input.paymentMethod})` + (input.notes ? ` — ${input.notes}` : ""),
      },
    ],
    orderId,
  };
  db.leads.push(lead);
  saveDb();
  return { order: o, lead };
}

export function advanceOrder(id: string): string {
  const o = db.orders.find((x) => x.id === id);
  if (!o) return "Order not found.";
  const next = ({ Pending: "Confirmed", Confirmed: "Packed", Packed: "Shipped", Shipped: "Delivered" } as const)[
    o.status as "Pending" | "Confirmed" | "Packed" | "Shipped"
  ];
  if (!next) return "This order cannot move further.";
  if (next === "Confirmed" || next === "Shipped") {
    for (const l of o.lines) {
      const free = next === "Confirmed" ? available(l.sku, o.wh) : onHand(l.sku, o.wh);
      if (free < l.qty)
        return `Not enough ${product(l.sku)?.name}: ${Math.max(free, 0)} free at ${o.wh}, ${l.qty} needed. Transfer stock or receive a purchase order first.`;
    }
  }
  if (next === "Shipped") o.lines.forEach((l) => move(l.sku, o.wh, -l.qty, "Shipped " + o.id));
  o.status = next;
  saveDb();
  return "";
}

export function cancelOrder(id: string) {
  const o = db.orders.find((x) => x.id === id);
  if (o && ["Pending", "Confirmed", "Packed"].includes(o.status)) {
    o.status = "Cancelled";
    saveDb();
  }
}

export function receivePO(id: string) {
  const p = db.purchaseOrders.find((x) => x.id === id);
  if (!p || p.status !== "Ordered") return;
  p.status = "Received";
  move(p.sku, p.wh, p.qty, "Received " + p.id);
  saveDb();
}

export interface LeadInput {
  company: string;
  contact: string;
  phone: string;
  email?: string;
  city: string;
  region: Region;
  source: string;
  sku: string;
  qty: number;
  rep?: string;
  notes?: Note[];
}

export function addLead(input: LeadInput): Lead {
  const p = product(input.sku);
  const l: Lead = {
    id: nextId(db.leads, "L-", 500),
    company: input.company,
    contact: input.contact,
    phone: input.phone,
    ...(input.email ? { email: input.email } : {}),
    city: input.city,
    region: input.region,
    source: input.source,
    sku: input.sku,
    qty: input.qty,
    value: (p?.price ?? 0) * input.qty,
    rep: input.rep ?? repFor(input.region),
    stage: "New",
    created: today(),
    followUp: today(),
    notes: input.notes ?? [{ date: today(), text: "Lead added" }],
  };
  db.leads.push(l);
  saveDb();
  return l;
}

export function setLeadStage(id: string, stage: LeadStage) {
  const l = db.leads.find((x) => x.id === id);
  if (!l || l.stage === stage) return;
  l.notes.push({ date: today(), text: `Stage changed from ${l.stage} to ${stage}` });
  l.stage = stage;
  if (stage === "Won" || stage === "Lost") l.followUp = "";
  saveDb();
}

export function setClaimStatus(id: string, status: ClaimStatus) {
  const c = db.claims.find((x) => x.id === id);
  if (!c) return;
  c.status = status;
  saveDb();
}

export function addClaim(input: { dealerId: string; sku: string; serial: string; issue: string }): Claim {
  const c: Claim = {
    id: nextId(db.claims, "WC-", 900),
    dealerId: input.dealerId,
    sku: input.sku,
    serial: input.serial,
    issue: input.issue,
    date: today(),
    status: "Open",
  };
  db.claims.push(c);
  saveDb();
  return c;
}

export function addPurchaseOrder(input: { sku: string; qty: number; supplier: string; wh: string; eta: string }): PurchaseOrder {
  const p: PurchaseOrder = {
    id: nextId(db.purchaseOrders, "PO-", 700),
    date: today(),
    status: "Ordered",
    ...input,
  };
  db.purchaseOrders.push(p);
  saveDb();
  return p;
}

export function addJobPosting(input: {
  title: string;
  department: string;
  location: string;
  type: JobType;
  experience: string;
  summary: string;
  requirements: string[];
}): JobPosting {
  const job: JobPosting = {
    id: nextId(db.jobs, "JOB-", 100),
    status: "Open",
    posted: today(),
    ...input,
  };
  db.jobs.unshift(job);
  saveDb();
  return job;
}

export function setJobStatus(id: string, status: JobStatus) {
  const job = db.jobs.find((j) => j.id === id);
  if (!job || job.status === status) return;
  job.status = status;
  saveDb();
}

export function submitJobApplication(input: {
  jobId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  portfolio?: string;
  note?: string;
}): JobApplication {
  const job = db.jobs.find((j) => j.id === input.jobId);
  const app: JobApplication = {
    id: nextId(db.applications, "APP-", 200),
    jobId: input.jobId,
    jobTitle: job?.title ?? "General application",
    name: input.name,
    email: input.email,
    phone: input.phone,
    city: input.city,
    experience: input.experience,
    portfolio: input.portfolio,
    note: input.note,
    stage: "Applied",
    date: today(),
  };
  db.applications.unshift(app);
  saveDb();
  return app;
}

export function setApplicationStage(id: string, stage: ApplicationStage) {
  const app = db.applications.find((a) => a.id === id);
  if (!app || app.stage === stage) return;
  app.stage = stage;
  saveDb();
}

export function monthly(orders: Order[], months = 6) {
  const out: { label: string; key: string; value: number }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    out.push({
      label: d.toLocaleString("en-IN", { month: "short" }),
      key,
      value: orders.filter((o) => o.date.startsWith(key)).reduce((s, o) => s + totals(o).taxable, 0),
    });
  }
  return out;
}
