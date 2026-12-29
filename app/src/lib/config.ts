import type { Tier } from "./types";

export interface AppConfig {
  brand: string;
  legal: string;
  tagline: string;
  city: string;
  email: string;
  phone: string;
  gstRate: number;
  tiers: Record<Tier, number>;
  shippingFlat: number;
  freeShippingAbove: number;
}

export const config: AppConfig = {
  brand: "VoltNest",
  legal: "VoltNest Energy (demo company)",
  tagline: "LiFePO4 battery packs",
  city: "Pune, Maharashtra",
  email: "sales@voltnest.example",
  phone: "+91 00000 00000",
  gstRate: 0.18,
  tiers: { Platinum: 0.18, Gold: 0.14, Silver: 0.1 },
  shippingFlat: 999,
  freeShippingAbove: 50000,
};
