/* Shared "database" (browser localStorage) and business rules used by all apps. */
(function () {
  const KEY = "voltnest-demo-v1";
  const C = window.VN_CONFIG;
  let db;
  const load = () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) {}
    return window.VN_SEED();
  };
  db = load();

  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const daysAgo = date => Math.round((Date.parse(today()) - Date.parse(date)) / 86400000);
  const nextId = (list, prefix, start) => prefix + (list.reduce((m, x) => Math.max(m, +x.id.split("-")[1] || 0), start) + 1);

  const VN = window.VN = {
    get db() { return db; },
    today, daysAgo, nextId,
    save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} },
    reload() { db = load(); },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} db = window.VN_SEED(); VN.save(); },
    product: sku => db.products.find(p => p.sku === sku),
    dealer: id => db.dealers.find(d => d.id === id),
    rep: id => db.reps.find(r => r.id === id),

    totals(o) {
      const gross = o.lines.reduce((s, l) => s + l.qty * l.price, 0);
      const discount = Math.round(gross * (o.discount || 0));
      const taxable = gross - discount;
      const gst = Math.round(taxable * C.gstRate);
      return { gross, discount, taxable, gst, total: taxable + gst };
    },
    live: () => db.orders.filter(o => o.status !== "Cancelled"),
    onHand: (sku, wh) => wh ? db.stock[sku][wh] : Object.values(db.stock[sku]).reduce((a, b) => a + b, 0),
    reserved: (sku, wh) => db.orders.filter(o => (o.status === "Confirmed" || o.status === "Packed") && (!wh || o.wh === wh))
      .reduce((s, o) => s + o.lines.filter(l => l.sku === sku).reduce((a, l) => a + l.qty, 0), 0),
    available: (sku, wh) => VN.onHand(sku, wh) - VN.reserved(sku, wh),
    incoming: sku => db.purchaseOrders.filter(p => p.sku === sku && p.status === "Ordered").reduce((s, p) => s + p.qty, 0),
    dailySales: sku => VN.live().filter(o => daysAgo(o.date) < 90)
      .reduce((s, o) => s + o.lines.filter(l => l.sku === sku).reduce((a, l) => a + l.qty, 0), 0) / 90,
    isLow: sku => VN.available(sku) < VN.product(sku).reorder,
    outstanding: dealerId => VN.live().filter(o => o.dealerId === dealerId && !o.paid).reduce((s, o) => s + VN.totals(o).total, 0),

    move(sku, wh, qty, reason) {
      db.stock[sku][wh] += qty;
      db.movements.unshift({ date: today(), sku, wh, qty, reason });
    },

    placeOrder({ dealerId, customer, region, rep, source, wh, lines, discount }) {
      const o = { id: nextId(db.orders, "SO-", 1000), date: today(), dealerId, customer, region, rep, source, wh, lines, discount, status: "Pending", paid: false };
      db.orders.push(o); VN.save(); return o;
    },

    /* Pending > Confirmed > Packed > Shipped > Delivered. Returns an error message or "". */
    advance(id) {
      const o = db.orders.find(x => x.id === id);
      const next = { Pending: "Confirmed", Confirmed: "Packed", Packed: "Shipped", Shipped: "Delivered" }[o.status];
      if (!next) return "This order cannot move further.";
      if (next === "Confirmed" || next === "Shipped") {
        for (const l of o.lines) {
          const free = next === "Confirmed" ? VN.available(l.sku, o.wh) : VN.onHand(l.sku, o.wh);
          if (free < l.qty) return `Not enough ${VN.product(l.sku).name} at ${o.wh}: ${Math.max(free, 0)} free, ${l.qty} needed. Transfer stock or receive a purchase order first.`;
        }
      }
      if (next === "Shipped") o.lines.forEach(l => VN.move(l.sku, o.wh, -l.qty, "Shipped " + o.id));
      o.status = next; VN.save(); return "";
    },
    cancel(id) {
      const o = db.orders.find(x => x.id === id);
      if (["Pending", "Confirmed", "Packed"].includes(o.status)) { o.status = "Cancelled"; VN.save(); }
    },
    receivePO(id) {
      const p = db.purchaseOrders.find(x => x.id === id);
      if (p.status !== "Ordered") return;
      p.status = "Received"; VN.move(p.sku, p.wh, p.qty, "Received " + p.id); VN.save();
    },
    addLead(data) {
      const l = Object.assign({ id: nextId(db.leads, "L-", 500), stage: "New", created: today(), followUp: today(), notes: [] }, data);
      l.value = VN.product(l.sku).price * l.qty;
      db.leads.push(l); VN.save(); return l;
    },
    /* Website and new leads go to the rep for the region. */
    repFor: region => (db.reps.find(r => r.region === region) || db.reps[0]).id,

    monthly(orders, months = 6) {
      const out = [], now = new Date();
      for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
        out.push({ label: d.toLocaleString("en-IN", { month: "short" }), key,
          value: orders.filter(o => o.date.startsWith(key)).reduce((s, o) => s + VN.totals(o).taxable, 0) });
      }
      return out;
    }
  };
})();
