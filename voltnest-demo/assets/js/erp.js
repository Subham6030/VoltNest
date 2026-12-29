(function () {
  const { html, inr, short, date, tag, table, kpis, hbars, toast, modal, closeModal, csv } = UI;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  let status = "Open", render;
  const head = (t, extra = "") => html`<div class="page-head"><h1>${t}</h1><div class="row">${extra}</div></div>`;
  const stockValue = () => sum(VN.db.products, p => VN.onHand(p.sku) * p.cost);
  const suggested = p => Math.max(0, Math.ceil(p.reorder * 2 - VN.available(p.sku) - VN.incoming(p.sku)));
  const cover = p => { const d = VN.dailySales(p.sku); return d ? Math.max(0, Math.round(VN.available(p.sku) / d)) + " days" : "No sales"; };
  const nextLabel = { Pending: "Confirm", Confirmed: "Mark packed", Packed: "Ship", Shipped: "Mark delivered" };

  const orderTable = list => table(["Order", "Customer", "Warehouse", "#Units", "#Total", "Status", "Payment", ""], list.map(o => html`<tr>
    <td><button class="btn sm" data-act="view" data-id="${o.id}">${o.id}</button><div class="muted small">${date(o.date)}</div></td><td>${o.customer}<div class="muted small">${o.source}</div></td><td>${o.wh}</td>
    <td class="num">${sum(o.lines, l => l.qty)}</td><td class="num">${inr(VN.totals(o).total)}</td><td>${tag(o.status)}</td>
    <td>${o.status === "Cancelled" ? "" : o.paid ? tag("Paid") : html`<button class="btn sm" data-act="paid" data-id="${o.id}">Record payment</button>`}</td>
    <td><div class="row">${nextLabel[o.status] ? html`<button class="btn sm primary" data-act="advance" data-id="${o.id}">${nextLabel[o.status]}</button>` : ""}${["Pending", "Confirmed", "Packed"].includes(o.status) ? html`<button class="btn sm danger" data-act="cancel" data-id="${o.id}">Cancel</button>` : ""}</div></td></tr>`), "No orders with this status.");

  const views = {
    home: ["Overview", () => {
      const openO = VN.db.orders.filter(o => !["Delivered", "Cancelled"].includes(o.status)), low = VN.db.products.filter(p => VN.isLow(p.sku));
      return html`${head("Operations overview")}${kpis([[openO.length, "Open orders"], [short(sum(VN.live().filter(o => !o.paid), o => VN.totals(o).total)), "Unpaid receivables"], [short(stockValue()), "Stock value at cost"], [low.length, "Batteries below reorder level"]])}
        <div class="grid g2"><div class="card"><h3>Reorder now</h3>${table(["Battery", "#Free", "#Incoming", "#Cover", ""], low.map(p => html`<tr><td>${p.name}</td><td class="num">${VN.available(p.sku)}</td><td class="num">${VN.incoming(p.sku)}</td><td class="num">${cover(p)}</td><td>${suggested(p) ? html`<button class="btn sm" data-act="po" data-id="${p.sku}">Order ${suggested(p)}</button>` : tag("Ordered")}</td></tr>`), "All batteries are above reorder level.")}</div>
        <div class="card"><h3>Stock value by warehouse</h3>${hbars(VN.db.warehouses.map(w => [w, sum(VN.db.products, p => VN.onHand(p.sku, w) * p.cost)]))}</div></div>
        <div class="card" style="margin-top:14px"><h3>Waiting for confirmation</h3>${orderTable(VN.db.orders.filter(o => o.status === "Pending").reverse())}</div>`;
    }],
    orders: ["Orders", () => html`${head("Orders", html`<button class="btn" data-act="exportOrders">Download CSV</button>`)}<div class="filters"><select id="status" aria-label="Order status">${["Open", "All", "Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"].map(s => html`<option ${s === status ? "selected" : ""}>${s}</option>`)}</select></div>
      <div class="card">${orderTable(VN.db.orders.filter(o => status === "All" || (status === "Open" ? !["Delivered", "Cancelled"].includes(o.status) : o.status === status)).reverse())}</div>`],
    inventory: ["Inventory", () => html`${head("Inventory", html`<button class="btn" data-act="adjust">Adjust stock</button><button class="btn" data-act="transfer">Transfer stock</button>`)}<div class="card">
      ${table(["Battery", ...VN.db.warehouses.map(w => "#" + w), "#Reserved", "#Free", "#Reorder at", "#Cover", "Level"], VN.db.products.map(p => html`<tr><td>${p.name}<div class="muted small">${p.sku}</div></td>${VN.db.warehouses.map(w => html`<td class="num">${VN.onHand(p.sku, w)}</td>`)}<td class="num">${VN.reserved(p.sku)}</td><td class="num"><b>${VN.available(p.sku)}</b></td><td class="num">${p.reorder}</td><td class="num">${cover(p)}</td><td>${tag(VN.isLow(p.sku) ? "Low stock" : "In stock")}</td></tr>`))}
      <p class="muted small" style="margin-top:10px">Free is stock on hand less confirmed and packed orders. Cover uses the last 90 days of sales.</p></div>`],
    purchasing: ["Purchasing", () => html`${head("Purchase orders", html`<button class="btn primary" data-act="po">New purchase order</button>`)}<div class="card">${table(["PO", "Supplier", "Battery", "#Qty", "To", "Expected", "Status", ""], VN.db.purchaseOrders.slice().reverse().map(p => html`<tr><td>${p.id}</td><td>${p.supplier}</td><td>${VN.product(p.sku).name}</td><td class="num">${p.qty}</td><td>${p.wh}</td><td>${date(p.eta)}</td><td>${tag(p.status)}</td><td>${p.status === "Ordered" ? html`<button class="btn sm primary" data-act="receive" data-id="${p.id}">Receive stock</button>` : ""}</td></tr>`))}</div>`],
    movements: ["Stock log", () => html`${head("Stock log")}<div class="card">${table(["Date", "Battery", "Warehouse", "#Change", "Reason"], VN.db.movements.map(m => html`<tr><td>${date(m.date)}</td><td>${VN.product(m.sku).name}</td><td>${m.wh}</td><td class="num">${m.qty > 0 ? "+" : ""}${m.qty}</td><td>${m.reason}</td></tr>`), "No movements yet. Ship an order or receive a purchase order and it will be logged here.")}</div>`],
    reports: ["Reports", () => {
      const lines = VN.live().flatMap(o => o.lines.map(l => ({ ...l, net: l.qty * l.price * (1 - o.discount), region: o.region })));
      const by = key => Object.entries(lines.reduce((m, l) => (m[key(l)] = (m[key(l)] || 0) + l.net, m), {})).sort((a, b) => b[1] - a[1]);
      const revenue = sum(lines, l => l.net), cost = sum(lines, l => l.qty * VN.product(l.sku).cost);
      return html`${head("Reports, last 6 months")}${kpis([[short(revenue), "Sales before GST"], [short(revenue - cost), "Gross margin"], [revenue ? Math.round((revenue - cost) / revenue * 100) + "%" : "0%", "Margin rate"], [sum(lines, l => l.qty * VN.product(l.sku).kwh).toFixed(0) + " kWh", "Energy sold"]])}
        <div class="grid g3"><div class="card"><h3>By application</h3>${hbars(by(l => VN.product(l.sku).cat))}</div><div class="card"><h3>By region</h3>${hbars(by(l => l.region))}</div><div class="card"><h3>By battery</h3>${hbars(by(l => VN.product(l.sku).name))}</div></div>`;
    }]
  };

  const productOptions = sel => VN.db.products.map(p => html`<option value="${p.sku}" ${p.sku === sel ? "selected" : ""}>${p.name}</option>`);
  const whOptions = () => VN.db.warehouses.map(w => html`<option>${w}</option>`);
  function form(title, fields, button, onSubmit) {
    const d = modal(html`<h2>${title}</h2><form id="f" class="grid g2" style="margin-top:14px">${fields}<div><button class="btn primary">${button}</button></div></form>`);
    d.querySelector("#f").onsubmit = e => {
      e.preventDefault();
      const error = onSubmit(Object.fromEntries(new FormData(e.target)));
      if (error) return toast(error);
      closeModal(); render();
    };
    return d;
  }

  const actions = {
    view: id => UI.invoice(VN.db.orders.find(o => o.id === id)),
    advance: id => { const err = VN.advance(id); render(); if (err) toast(err); },
    cancel: id => { if (confirm("Cancel order " + id + "?")) { VN.cancel(id); render(); } },
    paid: id => { VN.db.orders.find(o => o.id === id).paid = true; VN.save(); render(); toast("Payment recorded for " + id); },
    receive: id => { VN.receivePO(id); render(); toast(id + " received into stock"); },
    po: sku => {
      const p = VN.product(sku);
      form("New purchase order", html`<label>Battery<select name="sku">${productOptions(sku)}</select></label><label>Quantity<input type="number" name="qty" min="1" value="${p ? suggested(p) || p.reorder : 20}" required></label>
        <label>Supplier<select name="supplier"><option>Pune plant assembly</option><option>Eastern Cell Imports</option></select></label><label>Deliver to<select name="wh">${whOptions()}</select></label><label>Expected on<input type="date" name="eta" min="${VN.today()}" value="${VN.today()}" required></label>`, "Create purchase order", f => {
        VN.db.purchaseOrders.push({ id: VN.nextId(VN.db.purchaseOrders, "PO-", 700), date: VN.today(), status: "Ordered", ...f, qty: +f.qty }); VN.save(); toast("Purchase order created");
      });
    },
    transfer: () => form("Transfer stock", html`<label>Battery<select name="sku">${productOptions()}</select></label><label>Quantity<input type="number" name="qty" min="1" required></label><label>From<select name="from">${whOptions()}</select></label><label>To<select name="to">${whOptions()}</select></label>`, "Transfer", f => {
      const n = +f.qty;
      if (f.from === f.to) return "Choose two different warehouses.";
      if (VN.available(f.sku, f.from) < n) return `Only ${Math.max(0, VN.available(f.sku, f.from))} free at ${f.from}.`;
      VN.move(f.sku, f.from, -n, "Transfer to " + f.to); VN.move(f.sku, f.to, n, "Transfer from " + f.from); VN.save();
    }),
    adjust: () => form("Adjust stock", html`<label>Battery<select name="sku">${productOptions()}</select></label><label>Warehouse<select name="wh">${whOptions()}</select></label><label>Change (use minus to remove)<input type="number" name="qty" required></label><label>Reason<input name="reason" required></label>`, "Save adjustment", f => {
      const n = +f.qty;
      if (VN.onHand(f.sku, f.wh) + n < 0) return "Stock cannot go below zero.";
      VN.move(f.sku, f.wh, n, f.reason); VN.save();
    }),
    exportOrders: () => csv("orders.csv", [["Order", "Date", "Customer", "Warehouse", "Status", "Paid", "Taxable", "GST", "Total"], ...VN.db.orders.map(o => { const t = VN.totals(o); return [o.id, o.date, o.customer, o.wh, o.status, o.paid ? "Yes" : "No", t.taxable, t.gst, t.total]; })])
  };
  document.addEventListener("change", e => { if (e.target.id === "status") { status = e.target.value; render(); } });
  render = UI.app({ name: "Inventory and orders", views, actions });
})();
