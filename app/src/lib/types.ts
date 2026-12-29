export type Region = "West" | "North" | "South" | "East";
export type Tier = "Platinum" | "Gold" | "Silver";

export interface Product {
  sku: string;
  slug: string;
  name: string;
  cat: string;
  volt: number;
  ah: number;
  kwh: number;
  cycles: number;
  warranty: number;
  price: number;
  cost: number;
  reorder: number;
  use: string;
  blurb: string;
  features: string[];
  badge?: string;
}

export interface Rep {
  id: string;
  name: string;
  region: Region;
  target: number;
}

export interface Dealer {
  id: string;
  name: string;
  city: string;
  region: Region;
  type: "Distributor" | "Dealer";
  tier: Tier;
  contact: string;
  phone: string;
  creditLimit: number;
  rep: string;
}

export type OrderStatus = "Pending" | "Confirmed" | "Packed" | "Shipped" | "Delivered" | "Cancelled";
export type OrderChannel = "Dealer portal" | "Online store" | "CRM";
export type PaymentMethod = "UPI (demo)" | "Card (demo)" | "Cash on delivery";

export interface OrderLine {
  sku: string;
  qty: number;
  price: number;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  region: Region;
}

export interface Order {
  id: string;
  date: string;
  dealerId: string | null;
  customer: string;
  region: Region;
  rep: string;
  source: string;
  channel: OrderChannel;
  wh: string;
  lines: OrderLine[];
  discount: number;
  status: OrderStatus;
  paid: boolean;
  shipping?: number;
  email?: string;
  phone?: string;
  shipTo?: Address;
  paymentMethod?: string;
  leadId?: string;
}

export type LeadStage = "New" | "Contacted" | "Qualified" | "Proposal" | "Won" | "Lost";

export interface Note {
  date: string;
  text: string;
}

export interface Lead {
  id: string;
  company: string;
  contact: string;
  phone: string;
  city: string;
  region: Region;
  source: string;
  sku: string;
  qty: number;
  value: number;
  rep: string;
  stage: LeadStage;
  created: string;
  followUp: string;
  notes: Note[];
  email?: string;
  orderId?: string;
}

export type QuoteStatus = "Sent" | "Accepted" | "Rejected";

export interface Quote {
  id: string;
  leadId: string;
  date: string;
  discount: number;
  lines: OrderLine[];
  status: QuoteStatus;
}

export type POStatus = "Ordered" | "Received";

export interface PurchaseOrder {
  id: string;
  supplier: string;
  sku: string;
  qty: number;
  status: POStatus;
  wh: string;
  date: string;
  eta: string;
}

export type ClaimStatus = "Open" | "Inspecting" | "Replaced" | "Rejected";

export interface Claim {
  id: string;
  dealerId: string;
  sku: string;
  issue: string;
  status: ClaimStatus;
  date: string;
  serial: string;
}

export interface Movement {
  date: string;
  sku: string;
  wh: string;
  qty: number;
  reason: string;
}

export type JobStatus = "Open" | "Paused" | "Closed";
export type JobType = "Full-time" | "Contract" | "Internship";

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  location: string;
  type: JobType;
  experience: string;
  summary: string;
  requirements: string[];
  status: JobStatus;
  posted: string;
}

export type ApplicationStage = "Applied" | "Reviewing" | "Interview" | "Offer" | "Hired" | "Rejected";

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  portfolio?: string;
  note?: string;
  stage: ApplicationStage;
  date: string;
}

export interface DB {
  v: 2;
  products: Product[];
  warehouses: string[];
  reps: Rep[];
  dealers: Dealer[];
  stock: Record<string, Record<string, number>>;
  orders: Order[];
  leads: Lead[];
  quotes: Quote[];
  purchaseOrders: PurchaseOrder[];
  claims: Claim[];
  movements: Movement[];
  jobs: JobPosting[];
  applications: JobApplication[];
}

export interface Totals {
  gross: number;
  discount: number;
  taxable: number;
  gst: number;
  shipping: number;
  total: number;
}

export type CartState = Record<string, number>;
