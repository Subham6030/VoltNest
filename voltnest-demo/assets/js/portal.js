(function () {
  const { html, inr, short, date, tag, table, kpis, bars, toast, modal, closeModal, csv } = UI, C = VN_CONFIG;
  let me = "D101", cart = {}, render;
  try { me = sessionStorage.getItem("vn-dealer") || me; } catch (e) {}
  const dealer = () => VN.dealer(me);
  const mine = () => VN.db.orders.filter(o => o.dealerId === me).slice().reverse();
  const price = p => Math.round(p.price * (1 - C.tiers[dealer().tier]));
  const homeWh = () => ({ North: "Delhi depot", South: "Bengaluru depot" }[dealer().region] || "Pune plant");
  const availability = sku => { const n = VN.available(sku, homeWh()); return n >= 10 ? "In stock" : n > 0 ? "Limited" : "On order"; };
  const cartOrder = () => ({ lines: Object.entries(cart).filter(([, n]) => n > 0).map(([sku, qty]) => ({ sku, qty, price: VN.product(sku).price })), discount: C.tiers[dealer().tier] });
  const head = t => html`<div class="page-head"><div><h1>${t}</h1><div class="muted">${dealer().name}, ${dealer().city}. ${dealer().tier} ${dealer().type.toLowerCase()}.</div></div>
    <label>Demo sign-in as<select id="who">${VN.db.dealers.map(d => html`<option value="${d.id}" ${d.id === me ? "selected" : ""}>${d.name}</option>`)}</select></label></div>`;
  const orderRows = list => list.map(o => html`<tr><td>${o.id}<div class="muted small">${date(o.date)}</div></td><td>${o.lines.map(l => html`<div>${l.qty} × ${VN.product(l.sku).name}</div>`)}</td><td class="num">${inr(VN.totals(o).total)}</td><td>${tag(o.status)}</td><td>${o.status === "Cancelled" ? "" : tag(o.paid ? "Paid" : "Due")}</td>
    <td><div class="row"><button class="btn sm" data-act="invoice" data-id="${o.id}">Invoice</button><button class="btn sm" data-act="reorder" data-id="${o.id}">Order again</button></div></td></tr>`);
  const heads = ["Order", "Items", "#Total", "Status", "Payment", ""];

  const views = {
    home: ["Overview", () => {
      const out = VN.outstanding(me), d = dealer(), list = mine();
      return html`${head("Overview")}${kpis([[short(VN.monthly(list.filter(o => o.status !== "Cancelled")).at(-1).value), "Purchases this month"], [short(out), "Amount due"], [short(Math.max(0, d.creditLimit - out)), "Credit available of " + short(d.creditLimit)], [list.filter(o => !["Delivered", "Cancelled"].includes(o.status)).length, "Orders in progress"]])}
        <div class="card"><h3>Your purchases before GST</h3><div style="max-width:720px">${bars(VN.monthly(list.filter(o => o.status !== "Cancelled")), "Purchases by month")}</div></div>
        <div class="card" style="margin-top:14px"><h3>Recent orders</h3>${table(heads, orderRows(list.slice(0, 5)), "No orders yet. Open Place order to start.")}</div>`;
    }],
    order: ["Place order", () => {
      const o = cartOrder(), t = VN.totals(o);
      return html`${head("Place order")}<div class="card">${table(["Battery", "Availability", "#List", "#Your price", "Quantity"], VN.db.products.map(p => html`<tr><td><b>${p.name}</b><div class="muted small">${p.sku}, ${p.cat}</div></td><td>${tag(availability(p.sku))}</td><td class="num muted">${inr(p.price)}</td><td class="num">${inr(price(p))}</td>
        <td><input type="number" min="0" max="500" step="1" style="width:90px" data-qty="${p.sku}" value="${cart[p.sku] || ""}" placeholder="0" aria-label="Quantity of ${p.name}"></td></tr>`))}</div>
        <div class="card row spread" style="margin-top:14px;position:sticky;bottom:10px"><div id="summary">${summary(o, t)}</div><button class="btn primary" data-act="place" ${o.lines.length ? "" : "disabled"}>Place order</button></div>`;
    }],
    orders: ["My orders", () => html`${head("My orders")}<div class="card">${table(heads, orderRows(mine()), "No orders yet.")}</div>`],
    warranty: ["Warranty", () => html`${head("Warranty")}<form class="card grid g3" id="claim"><label>Battery<select name="sku">${VN.db.products.map(p => html`<option value="${p.sku}">${p.name}</option>`)}</select></label>
      <label>Serial number<input name="serial" required maxlength="30"></label><label>What is wrong?<input name="issue" required maxlength="160"></label><div><button class="btn primary">Raise claim</button></div></form>
      <div class="card" style="margin-top:14px">${table(["Claim", "Battery", "Issue", "Raised", "Status"], VN.db.claims.filter(c => c.dealerId === me).reverse().map(c => html`<tr><td>${c.id}</td><td>${VN.product(c.sku).name}<div class="muted small">${c.serial}</div></td><td>${c.issue}</td><td>${date(c.date)}</td><td>${tag(c.status)}</td></tr>`), "No claims raised.")}</div>`],
    prices: ["Price list", () => html`<div>${head("Price list")}</div><div class="row" style="margin-bottom:12px"><button class="btn" data-act="prices">Download CSV</button><span class="muted small">${dealer().tier} discount: ${C.tiers[dealer().tier] * 100}% off list. GST extra.</span></div>
      <div class="card">${table(["Battery", "#Energy", "#Warranty", "#Your price"], VN.db.products.map(p => html`<tr><td>${p.name}</td><td class="num">${p.kwh} kWh</td><td class="num">${p.warranty} years</td><td class="num">${inr(price(p))}</td></tr>`))}</div>`]
  };
  function summary(o, t) {
    return o.lines.length ? html`<b>${o.lines.reduce((s, l) => s + l.qty, 0)} units, ${inr(t.total)}</b><div class="muted small">Includes ${inr(t.discount)} tier discount and ${inr(t.gst)} GST. Ships from ${homeWh()}.</div>` : html`<span class="muted">Enter a quantity to start your order.</span>`;
  }

  const actions = {
    invoice: id => UI.invoice(VN.db.orders.find(o => o.id === id)),
    reorder: id => { cart = {}; VN.db.orders.find(o => o.id === id).lines.forEach(l => cart[l.sku] = l.qty); if (location.hash === "#order") render(); else location.hash = "order"; },
    place: () => {
      const o = cartOrder(), d = dealer(), total = VN.totals(o).total, out = VN.outstanding(me);
      if (!o.lines.length) return;
      if (out + total > d.creditLimit) return toast(`Over your credit limit by ${inr(out + total - d.creditLimit)}. Reduce the order or clear dues.`);
      const placed = VN.placeOrder({ ...o, dealerId: me, customer: d.name, region: d.region, rep: d.rep, source: "Dealer portal", wh: homeWh() });
      cart = {}; location.hash = "orders"; toast(placed.id + " placed. It is now pending confirmation.");
    },
    prices: () => csv("price-list.csv", [["SKU", "Battery", "kWh", "Warranty years", "List price", "Your price"], ...VN.db.products.map(p => [p.sku, p.name, p.kwh, p.warranty, p.price, price(p)])])
  };
  document.addEventListener("input", e => {
    const sku = e.target.dataset.qty; if (!sku) return;
    cart[sku] = Math.min(500, Math.max(0, Math.floor(+e.target.value || 0)));
    const o = cartOrder();
    document.getElementById("summary").innerHTML = summary(o, VN.totals(o));
    document.querySelector('[data-act="place"]').disabled = !o.lines.length;
  });
  document.addEventListener("change", e => {
    if (e.target.id !== "who") return;
    me = e.target.value; cart = {};
    try { sessionStorage.setItem("vn-dealer", me); } catch (x) {}
    render();
  });
  document.addEventListener("submit", e => {
    if (e.target.id !== "claim") return;
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    VN.db.claims.push({ id: VN.nextId(VN.db.claims, "WC-", 900), dealerId: me, date: VN.today(), status: "Open", ...f });
    VN.save(); render(); toast("Claim raised");
  });
  render = UI.app({ name: "Dealer portal", views, actions });
})();
