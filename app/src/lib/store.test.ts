import { beforeEach, describe, expect, it } from "vitest";
import {
  addJobPosting,
  advanceOrder,
  available,
  getDb,
  onHand,
  placeOnlineOrder,
  resetDb,
  setApplicationStage,
  setJobStatus,
  submitJobApplication,
  totals,
} from "./store";
import type { Address } from "./types";

const address: Address = {
  line1: "12 Test Lane",
  city: "Pune",
  state: "Maharashtra",
  pincode: "411001",
  region: "West",
};

describe("store", () => {
  beforeEach(() => {
    resetDb();
  });

  it("seeds deterministic sample data including online orders", () => {
    const db = getDb();
    expect(db.products).toHaveLength(9);
    expect(db.orders.filter((o) => o.channel === "Online store")).toHaveLength(2);
    expect(db.orders.find((o) => o.id === "SO-1001")).toBeTruthy();
    const db2 = seedSnapshot();
    expect(db2.orders[0].lines).toEqual(db.orders[0].lines);
  });

  it("places an online order with GST, shipping and a linked CRM lead", () => {
    const { order, lead } = placeOnlineOrder({
      customer: "Test Buyer",
      email: "buyer@example.com",
      phone: "+91 99999 00000",
      address,
      paymentMethod: "UPI (demo)",
      lines: [{ sku: "VN-HB12100", qty: 1 }],
    });

    expect(order.status).toBe("Pending");
    expect(order.paid).toBe(true);
    expect(order.channel).toBe("Online store");
    expect(order.wh).toBe("Pune plant");
    expect(order.shipping).toBe(999);
    expect(totals(order)).toMatchObject({
      gross: 26500,
      discount: 0,
      taxable: 26500,
      gst: 4770,
      shipping: 999,
      total: 32269,
    });
    expect(lead.source).toBe("Online store");
    expect(lead.stage).toBe("Won");
    expect(lead.orderId).toBe(order.id);
    expect(order.leadId).toBe(lead.id);
    expect(getDb().leads.some((l) => l.id === lead.id)).toBe(true);
  });

  it("gives free shipping above the threshold and COD stays unpaid", () => {
    const { order } = placeOnlineOrder({
      customer: "Test Buyer",
      email: "buyer@example.com",
      phone: "+91 99999 00000",
      address,
      paymentMethod: "Cash on delivery",
      lines: [{ sku: "VN-SR51100", qty: 1 }],
    });
    expect(order.shipping).toBe(0);
    expect(order.paid).toBe(false);
    expect(totals(order).total).toBe(92000 + Math.round(92000 * 0.18));
  });

  it("ignores unknown SKUs and rejects an empty cart", () => {
    expect(() =>
      placeOnlineOrder({
        customer: "Test Buyer",
        email: "buyer@example.com",
        phone: "+91 99999 00000",
        address,
        paymentMethod: "UPI (demo)",
        lines: [{ sku: "NOPE", qty: 1 }],
      }),
    ).toThrow(/empty/i);
  });

  it("moves orders through fulfillment and deducts stock on shipping", () => {
    const { order } = placeOnlineOrder({
      customer: "Test Buyer",
      email: "buyer@example.com",
      phone: "+91 99999 00000",
      address,
      paymentMethod: "UPI (demo)",
      lines: [{ sku: "VN-HB12100", qty: 2 }],
    });
    const before = onHand("VN-HB12100", "Pune plant");

    expect(advanceOrder(order.id)).toBe("");
    expect(getDb().orders.find((o) => o.id === order.id)?.status).toBe("Confirmed");
    expect(advanceOrder(order.id)).toBe("");
    expect(getDb().orders.find((o) => o.id === order.id)?.status).toBe("Packed");
    expect(advanceOrder(order.id)).toBe("");
    expect(getDb().orders.find((o) => o.id === order.id)?.status).toBe("Shipped");
    expect(onHand("VN-HB12100", "Pune plant")).toBe(before - 2);
    expect(getDb().movements[0]).toMatchObject({ sku: "VN-HB12100", qty: -2, reason: "Shipped " + order.id });

    expect(advanceOrder(order.id)).toBe("");
    expect(getDb().orders.find((o) => o.id === order.id)?.status).toBe("Delivered");
    expect(advanceOrder(order.id)).toMatch(/cannot move further/i);
  });

  it("blocks confirming an order when free stock is short", () => {
    const free = available("VN-SR51200", "Pune plant");
    const { order } = placeOnlineOrder({
      customer: "Test Buyer",
      email: "buyer@example.com",
      phone: "+91 99999 00000",
      address,
      paymentMethod: "UPI (demo)",
      lines: [{ sku: "VN-SR51200", qty: free + 1 }],
    });
    expect(advanceOrder(order.id)).toMatch(/Not enough/i);
    expect(getDb().orders.find((o) => o.id === order.id)?.status).toBe("Pending");
  });

  it("publishes job postings and tracks career applications", () => {
    const job = addJobPosting({
      title: "Test Engineer",
      department: "Engineering",
      location: "Pune",
      type: "Full-time",
      experience: "2 years",
      summary: "Test BMS hardware.",
      requirements: ["Oscilloscope"],
    });
    expect(job.status).toBe("Open");
    const app = submitJobApplication({
      jobId: job.id,
      name: "Kiran Rao",
      email: "kiran@example.com",
      phone: "+91 90000 11111",
      city: "Pune",
      experience: "2 years",
    });
    expect(app.stage).toBe("Applied");
    setApplicationStage(app.id, "Interview");
    setJobStatus(job.id, "Closed");
    const db = getDb();
    expect(db.applications.find((a) => a.id === app.id)?.stage).toBe("Interview");
    expect(db.jobs.find((j) => j.id === job.id)?.status).toBe("Closed");
  });
});

function seedSnapshot() {
  resetDb();
  return getDb();
}
