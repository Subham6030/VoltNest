(function () {
  const { html, inr, table, toast, date } = UI, C = VN_CONFIG, db = VN.db;
  const loads = [["LED lights", 9, 6], ["Ceiling fans", 50, 3], ["Wi-Fi router", 12, 1], ["Television", 90, 1], ["Laptops", 60, 1], ["Refrigerator", 150, 0], ["Desktop PC", 200, 0], ["Water pump (0.5 HP)", 375, 0]];
  let hours = 4;
  const cats = [...new Set(db.products.map(p => p.cat))];

  document.getElementById("app").innerHTML = html`
  <header class="top"><div class="wrap"><a class="brand" href="#"><i></i>${C.brand}</a>
    <nav><a href="#products">Batteries</a><a href="#process">How we build</a><a href="#dealers">Find a dealer</a><a href="#contact">Get a quote</a></nav>
    <button class="btn sm" data-theme-toggle>Light / dark</button><a class="btn sm primary" href="portal.html">Dealer sign in</a></div></header>
  <main class="wrap">
    <div class="hero">
      <div><h1>Know your backup before the power cuts.</h1>
        <p>${C.brand} builds lithium iron phosphate packs for homes, rooftop solar, e-rickshaws, scooters and telecom sites. Pick what you need to keep running and see the battery that fits.</p>
        <div class="row"><a class="btn primary" href="#contact">Get a quote</a><a class="btn" href="#products">See all batteries</a></div></div>
      <div class="card sizer"><h3>Size your home backup</h3>
        <div class="loads">${loads.map(([n, w, q], i) => html`<div><span>${n} <span class="muted small">${w} W</span></span>
          <span class="stepper"><button data-step="-1" data-i="${i}" aria-label="Fewer: ${n}">−</button><output id="q${i}">${q}</output><button data-step="1" data-i="${i}" aria-label="More: ${n}">+</button></span></div>`)}</div>
        <label><span>Backup needed: <b id="hrs">4 hours</b></span><input type="range" id="hours" min="1" max="12" value="4"></label>
        <div class="pack" aria-hidden="true">${Array.from({ length: 16 }, () => html`<i></i>`)}</div>
        <div id="sizeOut" aria-live="polite"></div></div>
    </div>

    <section class="block" id="products"><h2>Battery range</h2><p class="lede">List prices before GST. Cycle life is a design rating for sample purposes.</p>
      <div class="filters"><select id="cat" aria-label="Application"><option value="">All applications</option>${cats.map(c => html`<option>${c}</option>`)}</select></div>
      <div class="card" id="list"></div></section>

    <section class="block" id="process"><h2>How a pack is built</h2><p class="lede">Every pack carries a serial number that follows it from cell to warranty claim.</p>
      <ol class="steps"><li><b>Cell grading</b>Capacity and internal resistance are matched before assembly.</li><li><b>Pack assembly</b>Cells are welded into modules with insulation and thermal spacing.</li><li><b>BMS fitting</b>The battery management system guards voltage, current and temperature.</li><li><b>Load testing</b>Each pack is charged and discharged and its result logged.</li><li><b>Dispatch</b>Packs ship from Pune, Delhi or Bengaluru.</li></ol></section>

    <section class="block" id="dealers"><h2>Find a dealer</h2><p class="lede">Sample partner network.</p>
      <div class="filters"><select id="region" aria-label="Region"><option value="">All regions</option>${["North", "South", "East", "West"].map(c => html`<option>${c}</option>`)}</select></div>
      <div class="card" id="dealerList"></div></section>

    <section class="block" id="contact"><h2>Get a quote</h2><p class="lede">Your enquiry appears in the CRM as a new lead, assigned to the sales rep for your region.</p>
      <form class="card grid g2" id="enquiry">
        <label>Your name<input name="contact" required maxlength="60"></label>
        <label>Company or household<input name="company" required maxlength="60"></label>
        <label>Phone<input name="phone" type="tel" required pattern="[0-9+ \\-]{8,16}" title="8 to 16 digits"></label>
        <label>City<input name="city" required maxlength="40"></label>
        <label>Region<select name="region"><option>West</option><option>North</option><option>South</option><option>East</option></select></label>
        <label>Battery<select name="sku" id="sku">${db.products.map(p => html`<option value="${p.sku}">${p.name}</option>`)}</select></label>
        <label>Quantity<input name="qty" type="number" min="1" max="1000" value="1" required></label>
        <label>Anything we should know<input name="msg" maxlength="200"></label>
        <div><button class="btn primary">Send enquiry</button></div>
      </form></section>
  </main>
  <footer><div class="wrap">${C.legal}, ${C.city}. ${C.email}, ${C.phone}<br>Demo website. All companies, people, prices and figures are fictional sample data.
    <div class="row" style="margin-top:10px"><a href="crm.html">CRM and sales</a><a href="portal.html">Dealer portal</a><a href="erp.html">Inventory and orders</a></div></div></footer>`;

  const $ = id => document.getElementById(id);
  const qty = loads.map(l => l[2]);

  function size() {
    const watts = loads.reduce((s, l, i) => s + l[1] * qty[i], 0);
    const need = watts * hours / 1000 / 0.81;          // 90% inverter efficiency x 90% depth of discharge
    const options = db.products.filter(p => p.cat === "Home backup" || p.cat === "Solar storage").sort((a, b) => a.kwh - b.kwh);
    const single = options.find(p => p.kwh >= need);
    const p = single || options[options.length - 1];
    const units = Math.max(1, Math.ceil(need / p.kwh));
    const used = watts ? need / (p.kwh * units) : 0;
    document.querySelectorAll(".pack i").forEach((c, i) => c.style.setProperty("--f", Math.max(0, Math.min(1, used * 16 - i)) * 100 + "%"));
    $("sizeOut").innerHTML = watts ? html`<div class="result"><div><b>${units} × ${p.name}</b>
      <div class="muted small">${watts} W load needs ${need.toFixed(1)} kWh; this gives ${(p.kwh * units).toFixed(1)} kWh. Inverter of at least ${(watts * 1.25 / 1000).toFixed(1)} kW.</div></div>
      <button class="btn primary" id="quoteThis" data-sku="${p.sku}" data-units="${units}">Quote this setup</button></div>
      <p class="muted small" style="margin-top:8px">Estimate only. An installer should confirm wiring, inverter and surge loads.</p>`
      : html`<p class="muted">Add at least one appliance to see a recommendation.</p>`;
  }
  function list() {
    const c = $("cat").value;
    $("list").innerHTML = table(["Battery", "Used for", "#Energy", "#Cycles", "#Warranty", "#List price", ""],
      db.products.filter(p => !c || p.cat === c).map(p => html`<tr><td><b>${p.name}</b><div class="muted small">${p.sku}, ${p.cat}</div></td><td>${p.use}</td>
        <td class="num">${p.kwh} kWh</td><td class="num">${p.cycles.toLocaleString("en-IN")}</td><td class="num">${p.warranty} years</td><td class="num">${inr(p.price)}</td>
        <td><button class="btn sm" data-enquire="${p.sku}">Enquire</button></td></tr>`));
  }
  function dealers() {
    const r = $("region").value;
    $("dealerList").innerHTML = table(["Partner", "City", "Type", "Phone"],
      db.dealers.filter(d => !r || d.region === r).map(d => html`<tr><td>${d.name}</td><td>${d.city}</td><td>${d.type}</td><td>${d.phone}</td></tr>`));
  }
  const enquire = (sku, n = 1) => { $("sku").value = sku; $("enquiry").qty.value = n; $("contact").scrollIntoView(); $("enquiry").contact.focus({ preventScroll: true }); };

  document.addEventListener("click", e => {
    const s = e.target.closest("[data-step]");
    if (s) { const i = +s.dataset.i; qty[i] = Math.max(0, Math.min(20, qty[i] + +s.dataset.step)); $("q" + i).value = qty[i]; size(); }
    const q = e.target.closest("#quoteThis"); if (q) enquire(q.dataset.sku, q.dataset.units);
    const b = e.target.closest("[data-enquire]"); if (b) enquire(b.dataset.enquire);
  });
  $("hours").oninput = e => { hours = +e.target.value; $("hrs").textContent = hours + (hours === 1 ? " hour" : " hours"); size(); };
  $("cat").onchange = list; $("region").onchange = dealers;
  $("enquiry").onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    VN.reload();
    const msg = f.msg; delete f.msg;
    const lead = VN.addLead({ ...f, qty: +f.qty, source: "Website", rep: VN.repFor(f.region), notes: [{ date: VN.today(), text: msg || "Website enquiry" }] });
    e.target.reset();
    toast(`Enquiry sent. Reference ${lead.id}, handled by ${VN.rep(lead.rep).name}.`);
  };
  addEventListener("storage", () => VN.reload());
  size(); list(); dealers();
})();
