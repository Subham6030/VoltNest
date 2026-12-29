import { beforeEach, describe, expect, it } from "vitest";
import {
  DEMO_ADMIN_ACCOUNTS,
  DEMO_DEALER_ACCOUNTS,
  getAuthSession,
  signInAdmin,
  signInDealer,
  signOut,
} from "./auth";

describe("auth", () => {
  beforeEach(() => {
    signOut();
  });

  it("signs in a demo admin account and persists the session", () => {
    const demo = DEMO_ADMIN_ACCOUNTS[0];
    const res = signInAdmin(demo.email, demo.password);
    expect(res.ok).toBe(true);
    expect(getAuthSession()?.role).toBe("admin");
    expect(getAuthSession()?.email).toBe(demo.email);
  });

  it("rejects invalid admin credentials", () => {
    const res = signInAdmin("admin@voltnest.example", "wrong-password");
    expect(res.ok).toBe(false);
    expect(getAuthSession()).toBeNull();
  });

  it("signs in a demo dealer by email or seeded dealer ID", () => {
    const demo = DEMO_DEALER_ACCOUNTS[0];
    const res1 = signInDealer(demo.email, demo.password);
    expect(res1.ok).toBe(true);
    expect(getAuthSession()?.role).toBe("dealer");
    expect(getAuthSession()?.id).toBe(demo.id);

    signOut();
    const res2 = signInDealer("D103", "dealer123");
    expect(res2.ok).toBe(true);
    expect(getAuthSession()?.id).toBe("D103");
  });

  it("clears the session on signOut", () => {
    signInAdmin(DEMO_ADMIN_ACCOUNTS[0].email, DEMO_ADMIN_ACCOUNTS[0].password);
    expect(getAuthSession()).not.toBeNull();
    signOut();
    expect(getAuthSession()).toBeNull();
  });
});
