(function () {
  const { html, inr, short, date, tag, table, kpis, bars, hbars, toast, modal, closeModal, csv } = UI;
  const STAGES = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const open = () => VN.db.leads.filter(l => !["Won", "Lost"].includes(l.stage));
  let q = "", repFilter = "", render;
  const match = l => (!repFilter || l.rep === repFilter) && (l.company + l.contact + l.city).toLowerCase().includes(q.toLowerCase());
  const repOptions = sel => VN.db.reps.map(r => html`<option value="${r.id}" ${r.id === sel ? "selected" : ""}>${r.name}</option>`);
  const head = (t, extra = "") => html`<div class="page-head"><h1>${t}</h1><div class="row">${extra}</div></div>`;
  const newBtn = html`<button class="btn primary" data-act="newLead">Add lead</button>`;
  const filters = () => html`<div class="filters"><input type="search" id="q" placeholder="Search company, contact, city" value="${q}" aria-label="Search leads"><select id="repF" aria-label="Sales rep"><option value="">All reps</option>${repOptions(repFilter)}</select></div>`;
  const followRows = list => list.map(l => html`<tr><td><button class="btn sm" data-act="lead" data-id="${l.id}">${l.company}</button></td><td>${VN.rep(l.rep).name}</td><td>${tag(l.stage)}</td><td class="num">${short(l.value)}</td>
    <td>${l.followUp < VN.today() ? html`<span class="tag bad">Overdue, ${date(l.followUp)}</span>` : date(l.followUp)}</td></tr>`);

  const views = {
    dashboard: ["Dashboard", () => {
      const L = VN.db.leads, won = L.filter(l => l.stage === "Won").length, closed = won + L.filter(l => l.stage === "Lost").length;
      const month = VN.monthly(VN.live());
      const due = open().filter(l => l.followUp && l.followUp <= VN.today()).sort((a, b) => a.followUp.localeCompare(b.followUp));
      const sources = [...new Set(L.map(l => l.source))].map(s => [s, L.filter(l => l.source === s).length]).sort((a, b) => b[1] - a[1]);
      return html`${head("Sales dashboard", newBtn)}
        ${kpis([[short(sum(open(), l => l.value)), "Open pipeline"], [short(month.at(-1).value), "Sales this month, before GST"], [closed ? Math.round(won / closed * 100) + "%" : "0%", "Win rate on closed leads"], [due.length, "Follow-ups due or overdue"]])}
        <div class="grid g2"><div class="card"><h3>Monthly sales before GST</h3>${bars(month, "Monthly sales")}</div>
        <div class="card"><h3>Open pipeline by stage</h3>${hbars(STAGES.slice(0, 4).map(s => [s, sum(L.filter(l => l.stage === s), l => l.value)]))}<h3 style="margin-top:22px">Leads by source</h3>${hbars(sources, v => v)}</div></div>
        <div class="card" style="margin-top:14px"><h3>Follow-ups due</h3>${table(["Company", "Rep", "Stage", "#Value", "Due"], followRows(due), "No follow-ups due. Check the pipeline for leads without a next date.")}</div>`;
    }],
    pipeline: ["Pipeline", () => html`${head("Pipeline", newBtn)}${filters()}<div class="kanban">${STAGES.map(s => {
      const items = VN.db.leads.filter(l => l.stage === s && match(l)).sort((a, b) => b.value - a.value);
      return html`<section class="col" data-stage="${s}"><header><span>${s} (${items.length})</span><span class="muted small">${short(sum(items, l => l.value))}</span></header>
        ${items.map(l => html`<div class="lead" draggable="true" data-lead="${l.id}"><button data-act="lead" data-id="${l.id}">${l.company}</button>${l.qty} × ${VN.product(l.sku).name}<div class="row spread"><b>${short(l.value)}</b><span class="muted">${VN.rep(l.rep).name.split(" ")[0]}</span></div></div>`)}</section>`;
    })}</div><p class="muted small">Drag a card to another stage, or open it and change the stage.</p>`],
    leads: ["Leads", () => html`${head("Leads", html`<button class="btn" data-act="export">Download CSV</button>${newBtn}`)}${filters()}<div class="card">
      ${table(["Company", "Contact", "Source", "Rep", "Stage", "#Value"], VN.db.leads.filter(match).slice().reverse().map(l => html`<tr><td><button class="btn sm" data-act="lead" data-id="${l.id}">${l.company}</button></td><td>${l.contact}<div class="muted small">${l.phone}</div></td><td>${l.source}</td><td>${VN.rep(l.rep).name}</td><td>${tag(l.stage)}</td><td class="num">${inr(l.value)}</td></tr>`), "No leads match. Clear the search or add a lead.")}</div>`],
    quotes: ["Quotations", () => html`${head("Quotations")}<div class="card">${table(["Quote", "Customer", "Date", "Status", "#Total", ""], VN.db.quotes.slice().reverse().map(x => {
      const l = VN.db.leads.find(a => a.id === x.leadId);
      return html`<tr><td>${x.id}</td><td>${l.company}</td><td>${date(x.date)}</td><td>${tag(x.status)}</td><td class="num">${inr(VN.totals(x).total)}</td>
        <td><div class="row"><button class="btn sm" data-act="viewQuote" data-id="${x.id}">View</button>${x.status === "Sent" ? html`<button class="btn sm primary" data-act="accept" data-id="${x.id}">Convert to order</button>` : ""}</div></td></tr>`;
    }), "No quotations yet. Open a lead and create one.")}</div>`],
    accounts: ["Dealers", () => html`${head("Dealers and distributors")}<div class="card">${table(["Partner", "Tier", "Rep", "#Sales, 6 months", "#Unpaid", "#Credit used", "Last order"], VN.db.dealers.map(d => {
      const os = VN.live().filter(o => o.dealerId === d.id), out = VN.outstanding(d.id);
      return html`<tr><td><b>${d.name}</b><div class="muted small">${d.city}, ${d.contact}</div></td><td>${d.tier}</td><td>${VN.rep(d.rep).name}</td><td class="num">${short(sum(os, o => VN.totals(o).taxable))}</td><td class="num">${short(out)}</td><td class="num">${Math.round(out / d.creditLimit * 100)}%</td><td>${os.length ? date(os.map(o => o.date).sort().at(-1)) : "None"}</td></tr>`;
    }))}</div>`],
    service: ["Warranty", () => html`${head("Warranty claims")}<div class="card">${table(["Claim", "Dealer", "Battery", "Issue", "Raised", "Status"], VN.db.claims.slice().reverse().map(c => html`<tr><td>${c.id}</td><td>${VN.dealer(c.dealerId).name}</td><td>${VN.product(c.sku).name}<div class="muted small">${c.serial}</div></td><td>${c.issue}</td><td>${date(c.date)}</td>
      <td><select data-claim="${c.id}" aria-label="Status of ${c.id}">${["Open", "Inspecting", "Replaced", "Rejected"].map(s => html`<option ${s === c.status ? "selected" : ""}>${s}</option>`)}</select></td></tr>`), "No claims.")}</div>`],
    team: ["Team", () => {
      const month = VN.today().slice(0, 7);
      return html`${head("Sales team")}<div class="card">${table(["Rep", "Region", "#Open leads", "#Open value", "#Sold this month", "#Of monthly target"], VN.db.reps.map(r => {
        const mine = open().filter(l => l.rep === r.id), sold = sum(VN.live().filter(o => o.rep === r.id && o.date.startsWith(month)), o => VN.totals(o).taxable);
        return html`<tr><td>${r.name}</td><td>${r.region}</td><td class="num">${mine.length}</td><td class="num">${short(sum(mine, l => l.value))}</td><td class="num">${short(sold)}</td><td class="num">${Math.round(sold / r.target * 100)}%</td></tr>`;
      }))}<p class="muted small" style="margin-top:10px">Monthly target per rep: ${short(VN.db.reps[0].target)}.</p></div>`;
    }]
  };

  function setStage(id, stage) {
    const l = VN.db.leads.find(x => x.id === id);
    if (!l || l.stage === stage) return;
    l.notes.push({ date: VN.today(), text: `Stage changed from ${l.stage} to ${stage}` });
    l.stage = stage; if (["Won", "Lost"].includes(stage)) l.followUp = "";
    VN.save(); render();
  }
  function openLead(id) {
    const l = VN.db.leads.find(x => x.id === id);
    const d = modal(html`<h2>${l.company}</h2><p class="muted">${l.contact}, ${l.phone}, ${l.city}. Source: ${l.source}.</p>
      <p style="margin:8px 0">${l.qty} × ${VN.product(l.sku).name}, list value <b>${inr(l.value)}</b></p>
      <div class="grid g3"><label>Stage<select id="mStage">${STAGES.map(s => html`<option ${s === l.stage ? "selected" : ""}>${s}</option>`)}</select></label>
      <label>Sales rep<select id="mRep">${repOptions(l.rep)}</select></label><label>Next follow-up<input type="date" id="mFollow" value="${l.followUp}"></label></div>
      <h3 style="margin:18px 0 6px">Activity</h3>${l.notes.slice().reverse().map(n => html`<p class="small" style="border-bottom:1px solid var(--line);padding:6px 0"><span class="muted">${date(n.date)}</span> ${n.text}</p>`)}
      <form id="noteForm" class="row" style="flex-wrap:nowrap;margin-top:10px"><input name="note" placeholder="Log a call, visit or message" required aria-label="Note"><button class="btn">Add note</button></form>
      <h3 style="margin:18px 0 6px">Quotation</h3><form id="quoteForm" class="row"><label>Quantity<input name="qty" type="number" min="1" value="${l.qty}" required></label><label>Discount %<input name="disc" type="number" min="0" max="25" value="5" required></label><button class="btn primary">Create quotation</button></form>`);
    d.querySelector("#mStage").onchange = e => { setStage(id, e.target.value); openLead(id); };
    d.querySelector("#mRep").onchange = e => { l.rep = e.target.value; VN.save(); render(); };
    d.querySelector("#mFollow").onchange = e => { l.followUp = e.target.value; VN.save(); render(); };
    d.querySelector("#noteForm").onsubmit = e => { e.preventDefault(); l.notes.push({ date: VN.today(), text: e.target.note.value }); VN.save(); openLead(id); };
    d.querySelector("#quoteForm").onsubmit = e => {
      e.preventDefault();
      const p = VN.product(l.sku), x = { id: VN.nextId(VN.db.quotes, "Q-", 300), leadId: id, date: VN.today(), status: "Sent", discount: +e.target.disc.value / 100, lines: [{ sku: l.sku, qty: +e.target.qty.value, price: p.price }] };
      VN.db.quotes.push(x); l.qty = x.lines[0].qty; l.value = p.price * l.qty; l.notes.push({ date: VN.today(), text: "Quotation " + x.id + " created" });
      if (!["Won", "Lost"].includes(l.stage)) l.stage = "Proposal";
      VN.save(); closeModal(); render(); toast(x.id + " created. Find it under Quotations.");
    };
  }

  const actions = {
    lead: openLead,
    export: () => csv("leads.csv", [["ID", "Company", "Contact", "Phone", "City", "Source", "Rep", "Stage", "Value"], ...VN.db.leads.map(l => [l.id, l.company, l.contact, l.phone, l.city, l.source, VN.rep(l.rep).name, l.stage, l.value])]),
    viewQuote: id => { const x = VN.db.quotes.find(a => a.id === id), l = VN.db.leads.find(a => a.id === x.leadId); UI.invoice({ ...x, customer: l.company }, "Quotation (demo)"); },
    accept: id => {
      const x = VN.db.quotes.find(a => a.id === id), l = VN.db.leads.find(a => a.id === x.leadId);
      const wh = { North: "Delhi depot", South: "Bengaluru depot" }[l.region] || "Pune plant";
      const o = VN.placeOrder({ customer: l.company, region: l.region, rep: l.rep, source: "CRM " + x.id, wh, lines: x.lines, discount: x.discount });
      x.status = "Accepted"; l.stage = "Won"; l.followUp = ""; l.notes.push({ date: VN.today(), text: `${x.id} accepted, order ${o.id} raised` });
      VN.save(); render(); toast(`${o.id} created and waiting in Inventory and orders.`);
    },
    newLead: () => {
      const d = modal(html`<h2>Add lead</h2><form id="lf" class="grid g2" style="margin-top:14px">
        <label>Company<input name="company" required></label><label>Contact person<input name="contact" required></label><label>Phone<input name="phone" required></label><label>City<input name="city" required></label>
        <label>Region<select name="region"><option>West</option><option>North</option><option>South</option><option>East</option></select></label>
        <label>Source<select name="source"><option>Cold call</option><option>Referral</option><option>Exhibition</option><option>Dealer referral</option><option>Website</option></select></label>
        <label>Battery<select name="sku">${VN.db.products.map(p => html`<option value="${p.sku}">${p.name}</option>`)}</select></label><label>Quantity<input name="qty" type="number" min="1" value="1" required></label>
        <div><button class="btn primary">Add lead</button></div></form>`);
      d.querySelector("#lf").onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); VN.addLead({ ...f, qty: +f.qty, rep: VN.repFor(f.region), notes: [{ date: VN.today(), text: "Lead added" }] }); closeModal(); render(); toast("Lead added"); };
    }
  };

  let drag;
  document.addEventListener("dragstart", e => { const c = e.target.closest?.("[data-lead]"); if (c) { drag = c.dataset.lead; e.dataTransfer.setData("text", drag); } });
  document.addEventListener("dragover", e => { const c = e.target.closest?.("[data-stage]"); if (c && drag) { e.preventDefault(); c.classList.add("over"); } });
  document.addEventListener("dragleave", e => e.target.closest?.("[data-stage]")?.classList.remove("over"));
  document.addEventListener("drop", e => { const c = e.target.closest?.("[data-stage]"); if (c && drag) { e.preventDefault(); setStage(drag, c.dataset.stage); drag = null; } });
  document.addEventListener("input", e => {
    if (e.target.id === "q") { q = e.target.value; render(); const i = document.getElementById("q"); i.focus(); i.setSelectionRange(q.length, q.length); }
  });
  document.addEventListener("change", e => {
    if (e.target.id === "repF") { repFilter = e.target.value; render(); }
    const c = e.target.dataset.claim;
    if (c) { VN.db.claims.find(x => x.id === c).status = e.target.value; VN.save(); toast(c + " marked " + e.target.value); }
  });
  render = UI.app({ name: "CRM and sales", views, actions });
})();
