import { config } from "./config";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export const short = (n: number) =>
  n >= 1e7 ? "₹" + (n / 1e7).toFixed(2) + " Cr" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(1) + " L" : inr(n);

export const date = (s?: string) =>
  s ? new Date(s + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Not set";

export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const daysAgo = (d: string) => Math.round((Date.parse(today()) - Date.parse(d)) / 86400000);

export type Tone = "good" | "warn" | "bad" | "info" | "muted";

const tones: Record<string, Tone> = {
  Delivered: "good",
  Won: "good",
  Received: "good",
  Accepted: "good",
  Replaced: "good",
  Paid: "good",
  "In stock": "good",
  Pending: "warn",
  Proposal: "warn",
  Open: "warn",
  Ordered: "warn",
  Limited: "warn",
  Due: "warn",
  Confirmed: "info",
  Packed: "info",
  Shipped: "info",
  Inspecting: "info",
  Sent: "info",
  New: "info",
  Lost: "bad",
  Cancelled: "bad",
  Rejected: "bad",
  "Low stock": "bad",
  "On order": "bad",
};

export const toneFor = (t: string): Tone => tones[t] ?? "muted";

export const gstLabel = `${Math.round(config.gstRate * 100)}%`;

export const orderSteps = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"] as const;
