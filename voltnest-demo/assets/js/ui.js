/* Small UI helpers. html`` escapes every value unless it is already html``. */
(function () {
  class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
  const esc = v => v instanceof Safe ? v.s : Array.isArray(v) ? v.map(esc).join("")
    : String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const html = (s, ...v) => new Safe(s.reduce((a, p, i) => a + p + (i < v.length ? esc(v[i]) : ""), ""));
  const C = window.VN_CONFIG;

  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const short = n => n >= 1e7 ? "₹" + (n / 1e7).toFixed(2) + " Cr" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(1) + " L" : inr(n);
  const date = s => s ? new Date(s + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Not set";
  const tone = { Delivered: "good", Won: "good", Received: "good", Accepted: "good", Replaced: "good", Paid: "good", "In stock": "good",
    Pending: "warn", Proposal: "warn", Open: "warn", Ordered: "warn", Limited: "warn", Due: "warn",
    Confirmed: "info", Packed: "info", Shipped: "info", Inspecting: "info", Sent: "info", New: "info",
    Lost: "bad", Cancelled: "bad", Rejected: "bad", "Low stock": "bad", "On order": "bad" };
  const tag = t => html`<span class="tag ${tone[t] || ""}">${t}</span>`;

  const table = (heads, rows, emptyText = "Nothing here yet.") => rows.length
    ? html`<div class="table-wrap"><table><thead><tr>${heads.map(h => h.startsWith("#") ? html`<th class="num">${h.slice(1)}</th>` : html`<th>${h}</th>`)}</tr></thead><tbody>${rows}</tbody></table></div>`
    : html`<div class="empty">${emptyText}</div>`;
  const kpis = list => html`<div class="kpis">${list.map(([v, l]) => html`<div class="kpi"><b>${v}</b><span>${l}</span></div>`)}</div>`;

  function bars(data, label) {
    const W = 600, H = 220, max = Math.max(1, ...data.map(d => d.value)), step = W / data.length;
    return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
      <line x1="0" x2="${W}" y1="190" y2="190"/>${data.map((d, i) => { const h = d.value / max * 160; return html`
      <rect class="bar" x="${i * step + step * .2}" y="${190 - h}" width="${step * .6}" height="${h}" rx="3"><title>${d.label}: ${inr(d.value)}</title></rect>
      <text x="${i * step + step / 2}" y="${183 - h}" text-anchor="middle">${short(d.value)}</text>
      <text x="${i * step + step / 2}" y="208" text-anchor="middle">${d.label}</text>`; })}</svg>`;
  }
  function hbars(items, fmt = short) {
    const max = Math.max(1, ...items.map(i => i[1]));
    return items.map(([l, v]) => html`<div class="hbar"><span>${l}</span><span class="t"><i style="width:${v / max * 100}%;display:block"></i></span><span class="num">${fmt(v)}</span></div>`);
  }

  function toast(msg) {
    document.querySelectorAll(".toast").forEach(t => t.remove());
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    (document.querySelector("dialog[open]") || document.body).append(t);
    setTimeout(() => t.remove(), 4200);
  }
  function modal(content) {
    let d = document.querySelector("dialog");
    if (!d) { d = document.createElement("dialog"); document.body.append(d); }
    d.innerHTML = html`<div class="noprint" style="text-align:right"><button class="btn sm" data-close>Close</button></div>${content}`;
    if (!d.open) d.showModal();
    d.querySelector("[data-close]").onclick = () => d.close();
    return d;
  }
  const closeModal = () => document.querySelector("dialog")?.close();

  function csv(name, rows) {
    const cell = v => { let s = String(v); if (/^[=+\-@]/.test(s) && isNaN(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  }

  function invoice(o, title = "Tax invoice (demo)") {
    const t = VN.totals(o);
    modal(html`<h2>${title}</h2><p class="muted">${C.legal}, ${C.city}</p>
      <p style="margin:12px 0"><b>${o.id}</b> dated ${date(o.date)}<br>Billed to ${o.customer}</p>
      ${table(["Item", "#Qty", "#Rate", "#Amount"], o.lines.map(l => html`<tr><td>${VN.product(l.sku).name}<div class="muted small">${l.sku}</div></td><td class="num">${l.qty}</td><td class="num">${inr(l.price)}</td><td class="num">${inr(l.qty * l.price)}</td></tr>`))}
      <p class="num" style="max-width:none;margin:12px 0">Subtotal ${inr(t.gross)}<br>Discount (${Math.round((o.discount || 0) * 100)}%) −${inr(t.discount)}<br>GST (${C.gstRate * 100}%) ${inr(t.gst)}<br><b style="font-size:1.2rem">Total ${inr(t.total)}</b></p>
      <div class="row noprint"><button class="btn primary" onclick="print()">Print or save as PDF</button></div>`);
  }

  /* theme */
  let theme = "dark";
  try { theme = localStorage.getItem("vn-theme") || "dark"; } catch (e) {}
  document.documentElement.dataset.theme = theme;
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-theme-toggle]")) return;
    theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("vn-theme", theme); } catch (x) {}
  });

  /* Hash-routed app shell shared by CRM, portal and ERP. */
  function app({ name, views, actions = {} }) {
    const root = document.getElementById("app");
    root.className = "app";
    root.innerHTML = html`<aside class="side"><a class="brand" href="index.html"><i></i>${C.brand}</a><div class="app-name">${name}</div>
      <nav>${Object.entries(views).map(([k, v]) => html`<a href="#${k}" data-nav="${k}">${v[0]}</a>`)}</nav>
      <div class="foot"><a href="index.html">Website</a><a href="crm.html">CRM and sales</a><a href="portal.html">Dealer portal</a><a href="erp.html">Inventory and orders</a>
      <button class="btn sm" data-theme-toggle>Light / dark</button><button class="btn sm" data-reset>Reset sample data</button></div></aside><main class="main"></main>`;
    const main = root.querySelector("main");
    const current = () => views[location.hash.slice(1)] ? location.hash.slice(1) : Object.keys(views)[0];
    const render = () => {
      const k = current();
      main.innerHTML = views[k][1]();
      root.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === k));
      document.title = views[k][0] + " | " + C.brand + " " + name;
    };
    document.addEventListener("click", e => {
      if (e.target.closest("[data-reset]") && confirm("Discard your changes and restore the sample data?")) { VN.reset(); closeModal(); render(); toast("Sample data restored"); }
      const el = e.target.closest("[data-act]");
      if (el && actions[el.dataset.act]) actions[el.dataset.act](el.dataset.id, el, render);
    });
    addEventListener("hashchange", () => { closeModal(); render(); scrollTo(0, 0); });
    addEventListener("storage", () => { VN.reload(); render(); });  // another tab changed data
    render();
    return render;
  }

  window.UI = { html, inr, short, date, tag, table, kpis, bars, hbars, toast, modal, closeModal, csv, invoice, app };
})();
