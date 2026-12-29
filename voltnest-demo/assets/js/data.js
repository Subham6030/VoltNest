/* Sample data generator. Deterministic (fixed seed), dated relative to today. */
(function () {
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  window.VN_SEED = function () {
    const r = rng(20260101);
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const pick = a => a[int(0, a.length - 1)];
    const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-"); };

    const P = (sku, name, cat, volt, ah, cycles, warranty, price, cost, reorder, use) =>
      ({ sku, name, cat, volt, ah, kwh: +(volt * ah / 1000).toFixed(2), cycles, warranty, price, cost, reorder, use });
    const products = [
      P("VN-HB12100", "HomeCell 12.8V 100Ah", "Home backup", 12.8, 100, 4000, 5, 26500, 18900, 60, "Inverter replacement for lights, fans and Wi-Fi"),
      P("VN-HB12150", "HomeCell 12.8V 150Ah", "Home backup", 12.8, 150, 4000, 5, 37900, 27400, 40, "Longer backup for homes and small shops"),
      P("VN-HB25100", "HomeCell 25.6V 100Ah", "Home backup", 25.6, 100, 4000, 5, 49500, 35800, 30, "24V inverter systems"),
      P("VN-SR51100", "SunStack 51.2V 100Ah", "Solar storage", 51.2, 100, 6000, 8, 92000, 66500, 24, "Wall-mounted rooftop solar storage"),
      P("VN-SR51200", "SunStack 51.2V 200Ah", "Solar storage", 51.2, 200, 6000, 8, 172000, 126000, 10, "Large villas and commercial solar"),
      P("VN-ER51105", "Cargo 51.2V 105Ah", "E-rickshaw", 51.2, 105, 3000, 3, 68500, 50200, 45, "Passenger and cargo three-wheelers"),
      P("VN-EV6030", "Swift 60V 30Ah", "Two-wheeler", 60.8, 30, 2000, 3, 29800, 21600, 50, "Electric scooters"),
      P("VN-EV7240", "Swift 72V 40Ah", "Two-wheeler", 73.6, 40, 2000, 3, 44800, 32700, 30, "High-speed electric two-wheelers"),
      P("VN-TL48100", "TowerGuard 48V 100Ah", "Telecom", 48, 100, 5000, 5, 79500, 58000, 16, "Telecom sites and server racks")
    ];

    const warehouses = ["Pune plant", "Delhi depot", "Bengaluru depot"];
    const reps = [["R1", "Aditi Rao", "West"], ["R2", "Karan Mehta", "North"], ["R3", "Farhan Ali", "South"], ["R4", "Sneha Das", "East"]]
      .map(([id, name, region]) => ({ id, name, region, target: 3000000 }));

    const dealers = [
      ["Shakti Power Solutions", "Pune", "West", "Distributor", "Platinum"],
      ["Green Wheel Traders", "Ahmedabad", "West", "Dealer", "Gold"],
      ["Capital Energy House", "Delhi", "North", "Distributor", "Platinum"],
      ["Doaba Battery Point", "Jalandhar", "North", "Dealer", "Silver"],
      ["Awadh E-Mobility", "Lucknow", "North", "Dealer", "Gold"],
      ["Deccan Solar Mart", "Hyderabad", "South", "Distributor", "Gold"],
      ["Kaveri Inverters", "Bengaluru", "South", "Dealer", "Silver"],
      ["Coromandel EV Hub", "Chennai", "South", "Dealer", "Gold"],
      ["Hooghly Power Agency", "Kolkata", "East", "Distributor", "Gold"],
      ["Kalinga Sun Systems", "Bhubaneswar", "East", "Dealer", "Silver"]
    ].map(([name, city, region, type, tier], i) => ({
      id: "D" + (101 + i), name, city, region, type, tier,
      contact: pick(["Rakesh", "Meena", "Imran", "Joseph", "Harpreet", "Lakshmi", "Sourav", "Nitin"]) + " " + pick(["Sharma", "Patil", "Khan", "Iyer", "Gill", "Bose"]),
      phone: "+91 00000 " + String(10001 + i),
      creditLimit: { Platinum: 6000000, Gold: 3500000, Silver: 2000000 }[tier],
      rep: { West: "R1", North: "R2", South: "R3", East: "R4" }[region]
    }));

    const stock = {};
    products.forEach(p => {
      stock[p.sku] = {};
      warehouses.forEach((w, i) => stock[p.sku][w] = Math.round(p.reorder * (i === 0 ? 1.1 : 0.45) * (0.5 + r())));
    });
    // two items deliberately short so the low-stock flow has something to show
    stock["VN-SR51200"] = { "Pune plant": 3, "Delhi depot": 1, "Bengaluru depot": 2 };
    stock["VN-ER51105"] = { "Pune plant": 14, "Delhi depot": 6, "Bengaluru depot": 4 };

    const whFor = region => ({ North: "Delhi depot", South: "Bengaluru depot" }[region] || "Pune plant");

    const orders = [];
    let no = 1001;
    for (let ago = 175; ago >= 0; ago -= int(1, 3)) {
      const d = pick(dealers);
      const used = new Set(), lines = [];
      for (let k = int(1, 3); k > 0; k--) {
        const p = pick(products);
        if (used.has(p.sku)) continue;
        used.add(p.sku);
        lines.push({ sku: p.sku, qty: p.price > 100000 ? int(1, 3) : int(2, 10), price: p.price });
      }
      const status = ago > 20 ? "Delivered" : ago > 12 ? pick(["Delivered", "Shipped"]) : ago > 6 ? pick(["Shipped", "Packed"]) : pick(["Pending", "Confirmed", "Pending"]);
      orders.push({ id: "SO-" + no++, date: day(-ago), dealerId: d.id, customer: d.name, region: d.region, rep: d.rep, source: "Dealer portal",
        wh: whFor(d.region), lines, discount: VN_CONFIG.tiers[d.tier], status, paid: status === "Delivered" && (ago > 45 || r() < 0.45) });
    }

    const names = ["Sunrise Apartments", "Metro Cold Storage", "Vidya Public School", "QuickCart Logistics", "Orchid Clinic", "Highway Dhaba Group", "Nimbus Data Rooms", "Patel Agro Farm",
      "Blue Lotus Resort", "City E-Rickshaw Union", "Trident Housing", "Zenith Telecom Services", "Maple Dental", "Urban Fleet Rentals", "Ganga Flour Mills", "Skyline Offices",
      "Lotus Dairy", "Kiran Motors", "Silver Oak Villas", "Prime Petro Station", "Anand Textiles", "Harbor Seafoods", "Saffron Bakery", "Northstar Coworking"];
    const stages = ["New", "New", "Contacted", "Contacted", "Qualified", "Qualified", "Proposal", "Proposal", "Won", "Won", "Lost"];
    const leads = names.map((company, i) => {
      const rep = pick(reps), p = pick(products), qty = int(2, 24), age = int(1, 80), stage = stages[i % stages.length];
      return { id: "L-" + (501 + i), company, contact: pick(["Amit", "Priya", "Vikram", "Neha", "Sameer", "Divya"]) + " " + pick(["Joshi", "Nair", "Singh", "Reddy", "Sen"]),
        phone: "+91 00000 " + (20001 + i), city: { West: "Mumbai", North: "Jaipur", South: "Mysuru", East: "Patna" }[rep.region], region: rep.region,
        source: pick(["Website", "Referral", "Exhibition", "Cold call", "Dealer referral"]), sku: p.sku, qty, value: p.price * qty, rep: rep.id, stage,
        created: day(-age), followUp: ["Won", "Lost"].includes(stage) ? "" : day(int(-3, 9)),
        notes: [{ date: day(-age), text: "Enquiry about " + qty + " x " + p.name }] };
    });

    const quotes = leads.filter(l => l.stage === "Proposal" || l.stage === "Won").map((l, i) => ({
      id: "Q-" + (301 + i), leadId: l.id, date: l.created, discount: 0.05, lines: [{ sku: l.sku, qty: l.qty, price: l.value / l.qty }],
      status: l.stage === "Won" ? "Accepted" : "Sent" }));

    const purchaseOrders = [
      ["PO-701", "Eastern Cell Imports", "VN-SR51200", 20, "Ordered", -9, 5],
      ["PO-702", "Pune plant assembly", "VN-ER51105", 60, "Ordered", -4, 3],
      ["PO-703", "Pune plant assembly", "VN-HB12100", 80, "Received", -30, -18]
    ].map(([id, supplier, sku, qty, status, a, b]) => ({ id, supplier, sku, qty, status, wh: "Pune plant", date: day(a), eta: day(b) }));

    const claims = [
      ["WC-901", "D103", "VN-HB12100", "Not charging past 60%", "Open", -3],
      ["WC-902", "D106", "VN-ER51105", "BMS cuts off under load", "Inspecting", -8],
      ["WC-903", "D101", "VN-EV6030", "Damaged connector on arrival", "Replaced", -26]
    ].map(([id, dealerId, sku, issue, status, a], i) => ({ id, dealerId, sku, issue, status, date: day(a), serial: sku.replace("VN-", "") + "-2606-" + (4411 + i) }));

    return { v: 1, products, warehouses, reps, dealers, stock, orders, leads, quotes, purchaseOrders, claims, movements: [] };
  };
})();
