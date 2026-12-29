import { config } from "./config";
import type {
  Claim,
  DB,
  Dealer,
  JobApplication,
  JobPosting,
  Lead,
  LeadStage,
  Order,
  OrderStatus,
  Product,
  PurchaseOrder,
  Quote,
  Region,
  Rep,
  Tier,
} from "./types";

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function day(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

function product(
  sku: string,
  slug: string,
  name: string,
  cat: string,
  volt: number,
  ah: number,
  cycles: number,
  warranty: number,
  price: number,
  cost: number,
  reorder: number,
  use: string,
  blurb: string,
  features: string[],
  badge?: string,
): Product {
  return {
    sku,
    slug,
    name,
    cat,
    volt,
    ah,
    kwh: +(volt * ah / 1000).toFixed(2),
    cycles,
    warranty,
    price,
    cost,
    reorder,
    use,
    blurb,
    features,
    ...(badge ? { badge } : {}),
  };
}

export function seed(): DB {
  const r = rng(20260101);
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const pick = <T,>(a: T[]): T => a[int(0, a.length - 1)];

  const products: Product[] = [
    product("VN-HB12100", "homecell-12v-100ah", "HomeCell 12.8V 100Ah", "Home backup", 12.8, 100, 4000, 5, 26500, 18900, 60,
      "Inverter replacement for lights, fans and Wi-Fi",
      "The everyday home backup pack. Replaces a tired lead-acid battery with more usable capacity, zero maintenance and a five-year warranty.",
      ["4000+ charge cycles", "Built-in smart BMS", "Drop-in lead-acid replacement", "Zero maintenance"], "Best seller"),
    product("VN-HB12150", "homecell-12v-150ah", "HomeCell 12.8V 150Ah", "Home backup", 12.8, 150, 4000, 5, 37900, 27400, 40,
      "Longer backup for homes and small shops",
      "Extra capacity for longer outages. Keeps lights, fans, a router, a TV and a small fridge running through the evening.",
      ["4000+ charge cycles", "Built-in smart BMS", "Runs TVs and small fridges", "5-year warranty"]),
    product("VN-HB25100", "homecell-24v-100ah", "HomeCell 25.6V 100Ah", "Home backup", 25.6, 100, 4000, 5, 49500, 35800, 30,
      "24V inverter systems",
      "A 24-volt pack for larger inverters and small commercial backup. Lower current draw and thinner wiring than 12V setups.",
      ["24V system compatible", "4000+ charge cycles", "Smart BMS protection", "5-year warranty"]),
    product("VN-SR51100", "sunstack-51v-100ah", "SunStack 51.2V 100Ah", "Solar storage", 51.2, 100, 6000, 8, 92000, 66500, 24,
      "Wall-mounted rooftop solar storage",
      "Store your rooftop solar for the evening. A 5.12 kWh wall-mount pack built for daily deep cycling.",
      ["6000+ charge cycles", "Wall-mount slim enclosure", "Works with hybrid inverters", "8-year warranty"], "Solar pick"),
    product("VN-SR51200", "sunstack-51v-200ah", "SunStack 51.2V 200Ah", "Solar storage", 51.2, 200, 6000, 8, 172000, 126000, 10,
      "Large villas and commercial solar",
      "10.24 kWh of storage for villas and small commercial rooftops. Stack more units for bigger arrays.",
      ["6000+ charge cycles", "10.24 kWh usable energy", "Parallel expansion ready", "8-year warranty"]),
    product("VN-ER51105", "cargo-51v-105ah", "Cargo 51.2V 105Ah", "E-rickshaw", 51.2, 105, 3000, 3, 68500, 50200, 45,
      "Passenger and cargo three-wheelers",
      "A rugged 51.2V pack for e-rickshaw fleets. Sealed, vibration-tested and ready for daily passenger routes.",
      ["3000+ charge cycles", "Vibration-resistant enclosure", "Fast 2-hour charging", "3-year warranty"]),
    product("VN-EV6030", "swift-60v-30ah", "Swift 60V 30Ah", "Two-wheeler", 60.8, 30, 2000, 3, 29800, 21600, 50,
      "Electric scooters",
      "Lightweight removable pack for electric scooters. Carry it inside to charge from any 5A socket.",
      ["Removable carry handle", "2000+ charge cycles", "Lightweight 11 kg", "3-year warranty"]),
    product("VN-EV7240", "swift-72v-40ah", "Swift 72V 40Ah", "Two-wheeler", 73.6, 40, 2000, 3, 44800, 32700, 30,
      "High-speed electric two-wheelers",
      "Higher voltage and capacity for 60-80 km/h electric two-wheelers. More range, same simple charging.",
      ["2000+ charge cycles", "High-discharge BMS", "IP67 sealed case", "3-year warranty"]),
    product("VN-TL48100", "towerguard-48v-100ah", "TowerGuard 48V 100Ah", "Telecom", 48, 100, 5000, 5, 79500, 58000, 16,
      "Telecom sites and server racks",
      "Rack-friendly 48V battery for telecom towers and server rooms. Long float life with remote monitoring support.",
      ["5000+ charge cycles", "19-inch rack mount", "Remote monitoring port", "5-year warranty"]),
  ];

  const warehouses = ["Pune plant", "Delhi depot", "Bengaluru depot"];

  const reps: Rep[] = [
    ["R1", "Aditi Rao", "West"],
    ["R2", "Karan Mehta", "North"],
    ["R3", "Farhan Ali", "South"],
    ["R4", "Sneha Das", "East"],
  ].map(([id, name, region]) => ({ id, name, region: region as Region, target: 3000000 }));

  const dealerRows = [
    ["Shakti Power Solutions", "Pune", "West", "Distributor", "Platinum"],
    ["Green Wheel Traders", "Ahmedabad", "West", "Dealer", "Gold"],
    ["Capital Energy House", "Delhi", "North", "Distributor", "Platinum"],
    ["Doaba Battery Point", "Jalandhar", "North", "Dealer", "Silver"],
    ["Awadh E-Mobility", "Lucknow", "North", "Dealer", "Gold"],
    ["Deccan Solar Mart", "Hyderabad", "South", "Distributor", "Gold"],
    ["Kaveri Inverters", "Bengaluru", "South", "Dealer", "Silver"],
    ["Coromandel EV Hub", "Chennai", "South", "Dealer", "Gold"],
    ["Hooghly Power Agency", "Kolkata", "East", "Distributor", "Gold"],
    ["Kalinga Sun Systems", "Bhubaneswar", "East", "Dealer", "Silver"],
  ] as const;

  const dealers: Dealer[] = dealerRows.map(([name, city, region, type, tier], i) => ({
    id: "D" + (101 + i),
    name,
    city,
    region: region as Region,
    type: type as Dealer["type"],
    tier: tier as Tier,
    contact: pick(["Rakesh", "Meena", "Imran", "Joseph", "Harpreet", "Lakshmi", "Sourav", "Nitin"]) + " " +
      pick(["Sharma", "Patil", "Khan", "Iyer", "Gill", "Bose"]),
    phone: "+91 00000 " + String(10001 + i),
    creditLimit: ({ Platinum: 6000000, Gold: 3500000, Silver: 2000000 } as Record<Tier, number>)[tier],
    rep: ({ West: "R1", North: "R2", South: "R3", East: "R4" } as Record<Region, string>)[region],
  }));

  const stock: DB["stock"] = {};
  products.forEach((p) => {
    stock[p.sku] = {};
    warehouses.forEach((w, i) => {
      stock[p.sku][w] = Math.round(p.reorder * (i === 0 ? 1.1 : 0.45) * (0.5 + r()));
    });
  });
  stock["VN-SR51200"] = { "Pune plant": 3, "Delhi depot": 1, "Bengaluru depot": 2 };
  stock["VN-ER51105"] = { "Pune plant": 14, "Delhi depot": 6, "Bengaluru depot": 4 };

  const whFor = (region: Region) =>
    (({ North: "Delhi depot", South: "Bengaluru depot" } as Record<string, string>)[region] || "Pune plant");

  const orders: Order[] = [];
  let no = 1001;
  for (let ago = 175; ago >= 0; ago -= int(1, 3)) {
    const d = pick(dealers);
    const used = new Set<string>();
    const lines: Order["lines"] = [];
    for (let k = int(1, 3); k > 0; k--) {
      const p = pick(products);
      if (used.has(p.sku)) continue;
      used.add(p.sku);
      lines.push({ sku: p.sku, qty: p.price > 100000 ? int(1, 3) : int(2, 10), price: p.price });
    }
    const status: OrderStatus = ago > 20 ? "Delivered" : ago > 12 ? pick(["Delivered", "Shipped"] as OrderStatus[]) : ago > 6 ? pick(["Shipped", "Packed"] as OrderStatus[]) : pick(["Pending", "Confirmed", "Pending"] as OrderStatus[]);
    orders.push({
      id: "SO-" + no++,
      date: day(-ago),
      dealerId: d.id,
      customer: d.name,
      region: d.region,
      rep: d.rep,
      source: "Dealer portal",
      channel: "Dealer portal",
      wh: whFor(d.region),
      lines,
      discount: config.tiers[d.tier],
      status,
      paid: status === "Delivered" && (ago > 45 || r() < 0.45),
    });
  }

  const onlineOrder = (
    id: string,
    daysBack: number,
    name: string,
    email: string,
    phone: string,
    region: Region,
    city: string,
    address: string,
    pincode: string,
    lines: Order["lines"],
    status: OrderStatus,
    paymentMethod: string,
    paid: boolean,
  ): Order => {
    const rep = reps.find((x) => x.region === region) ?? reps[0];
    const gross = lines.reduce((s, l) => s + l.qty * l.price, 0);
    return {
      id,
      date: day(-daysBack),
      dealerId: null,
      customer: name,
      region,
      rep: rep.id,
      source: "Online store",
      channel: "Online store",
      wh: whFor(region),
      lines,
      discount: 0,
      status,
      paid,
      shipping: gross >= config.freeShippingAbove ? 0 : config.shippingFlat,
      email,
      phone,
      shipTo: { line1: address, city, state: city, pincode, region },
      paymentMethod,
    };
  };

  const online1Id = "SO-" + no++;
  const online1 = onlineOrder(
    online1Id, 5, "Ananya Deshmukh", "ananya@example.com", "+91 00000 31001", "West", "Pune",
    "14, Rosewood Society, Baner Road", "411045",
    [{ sku: "VN-HB12150", qty: 1, price: 37900 }], "Shipped", "UPI (demo)", true,
  );
  const online2Id = "SO-" + no++;
  const online2 = onlineOrder(
    online2Id, 13, "Vikram Iyer", "vikram@example.com", "+91 00000 31002", "South", "Chennai",
    "22, Lake View Street, Adyar", "600020",
    [{ sku: "VN-SR51100", qty: 2, price: 92000 }], "Delivered", "Card (demo)", true,
  );
  orders.push(online1, online2);

  const names = [
    "Sunrise Apartments", "Metro Cold Storage", "Vidya Public School", "QuickCart Logistics", "Orchid Clinic",
    "Highway Dhaba Group", "Nimbus Data Rooms", "Patel Agro Farm", "Blue Lotus Resort", "City E-Rickshaw Union",
    "Trident Housing", "Zenith Telecom Services", "Maple Dental", "Urban Fleet Rentals", "Ganga Flour Mills",
    "Skyline Offices", "Lotus Dairy", "Kiran Motors", "Silver Oak Villas", "Prime Petro Station", "Anand Textiles",
    "Harbor Seafoods", "Saffron Bakery", "Northstar Coworking",
  ];
  const stages: LeadStage[] = ["New", "New", "Contacted", "Contacted", "Qualified", "Qualified", "Proposal", "Proposal", "Won", "Won", "Lost"];
  const leads: Lead[] = names.map((company, i) => {
    const rep = pick(reps);
    const p = pick(products);
    const qty = int(2, 24);
    const age = int(1, 80);
    const stage = stages[i % stages.length];
    return {
      id: "L-" + (501 + i),
      company,
      contact: pick(["Amit", "Priya", "Vikram", "Neha", "Sameer", "Divya"]) + " " + pick(["Joshi", "Nair", "Singh", "Reddy", "Sen"]),
      phone: "+91 00000 " + (20001 + i),
      city: { West: "Mumbai", North: "Jaipur", South: "Mysuru", East: "Patna" }[rep.region]!,
      region: rep.region,
      source: pick(["Website", "Referral", "Exhibition", "Cold call", "Dealer referral"]),
      sku: p.sku,
      qty,
      value: p.price * qty,
      rep: rep.id,
      stage,
      created: day(-age),
      followUp: ["Won", "Lost"].includes(stage) ? "" : day(int(-3, 9)),
      notes: [{ date: day(-age), text: "Enquiry about " + qty + " x " + p.name }],
    };
  });

  leads.push(
    {
      id: "L-601",
      company: "Ananya Deshmukh",
      contact: "Ananya Deshmukh",
      phone: "+91 00000 31001",
      email: "ananya@example.com",
      city: "Pune",
      region: "West",
      source: "Online store",
      sku: "VN-HB12150",
      qty: 1,
      value: 37900,
      rep: online1.rep,
      stage: "Won",
      created: online1.date,
      followUp: "",
      notes: [{ date: online1.date, text: "Online order " + online1.id + " placed (UPI (demo))" }],
      orderId: online1.id,
    },
    {
      id: "L-602",
      company: "Vikram Iyer",
      contact: "Vikram Iyer",
      phone: "+91 00000 31002",
      email: "vikram@example.com",
      city: "Chennai",
      region: "South",
      source: "Online store",
      sku: "VN-SR51100",
      qty: 2,
      value: 184000,
      rep: online2.rep,
      stage: "Won",
      created: online2.date,
      followUp: "",
      notes: [{ date: online2.date, text: "Online order " + online2.id + " placed (Card (demo))" }],
      orderId: online2.id,
    },
  );

  const quotes: Quote[] = leads
    .filter((l) => l.source !== "Online store" && (l.stage === "Proposal" || l.stage === "Won"))
    .map((l, i) => ({
      id: "Q-" + (301 + i),
      leadId: l.id,
      date: l.created,
      discount: 0.05,
      lines: [{ sku: l.sku, qty: l.qty, price: l.value / l.qty }],
      status: l.stage === "Won" ? "Accepted" : "Sent",
    }));

  const poRows = [
    ["PO-701", "Eastern Cell Imports", "VN-SR51200", 20, "Ordered", -9, 5],
    ["PO-702", "Pune plant assembly", "VN-ER51105", 60, "Ordered", -4, 3],
    ["PO-703", "Pune plant assembly", "VN-HB12100", 80, "Received", -30, -18],
  ] as const;
  const purchaseOrders: PurchaseOrder[] = poRows.map(([id, supplier, sku, qty, status, a, b]) => ({
    id, supplier, sku, qty, status: status as PurchaseOrder["status"], wh: "Pune plant", date: day(a), eta: day(b),
  }));

  const claimRows = [
    ["WC-901", "D103", "VN-HB12100", "Not charging past 60%", "Open", -3],
    ["WC-902", "D106", "VN-ER51105", "BMS cuts off under load", "Inspecting", -8],
    ["WC-903", "D101", "VN-EV6030", "Damaged connector on arrival", "Replaced", -26],
  ] as const;
  const claims: Claim[] = claimRows.map(([id, dealerId, sku, issue, status, a], i) => ({
    id, dealerId, sku, issue, status: status as Claim["status"], date: day(a), serial: sku.replace("VN-", "") + "-2606-" + (4411 + i),
  }));

  return {
    v: 2,
    products,
    warehouses,
    reps,
    dealers,
    stock,
    orders,
    leads,
    quotes,
    purchaseOrders,
    claims,
    movements: [],
    jobs: [
      {
        id: "JOB-101",
        title: "BMS Firmware Engineer",
        department: "Engineering",
        location: "Pune, Maharashtra",
        type: "Full-time",
        experience: "2-5 years",
        summary: "Own embedded C/C++ firmware for our smart LiFePO4 battery management systems, CAN/RS485 telemetry, and cell balancing.",
        requirements: [
          "Embedded C/C++ on ARM Cortex-M or STM32",
          "Hands-on experience with CAN bus, Modbus/RS485, or UART",
          "Understanding of LiFePO4 cell chemistry and protection thresholds",
        ],
        status: "Open",
        posted: day(-14),
      },
      {
        id: "JOB-102",
        title: "Regional Channel Sales Manager",
        department: "Sales",
        location: "Bengaluru, Karnataka",
        type: "Full-time",
        experience: "4-7 years",
        summary: "Expand VoltNest's South India distributor and solar-installer network, manage quarterly targets, and onboard Platinum dealers.",
        requirements: [
          "B2B channel sales in solar, inverter, or EV battery distribution",
          "Track record managing distributor credit limits and regional quotas",
          "Willingness to travel across Karnataka, Tamil Nadu, and Telangana",
        ],
        status: "Open",
        posted: day(-9),
      },
      {
        id: "JOB-103",
        title: "Warehouse & Dispatch Coordinator",
        department: "Operations",
        location: "Pune, Maharashtra",
        type: "Full-time",
        experience: "1-3 years",
        summary: "Coordinate daily pack-and-ship operations, inter-hub stock transfers, and hazardous-goods carrier compliance at our Pune plant.",
        requirements: [
          "Experience with ERP inventory & dispatch workflows",
          "Familiarity with LTL/FTL freight documentation and e-way bills",
          "Strong attention to serial-number tracking and safety checks",
        ],
        status: "Open",
        posted: day(-6),
      },
      {
        id: "JOB-104",
        title: "Field Service & Warranty Technician",
        department: "Service",
        location: "Delhi NCR",
        type: "Full-time",
        experience: "1-4 years",
        summary: "Diagnose on-site battery installations, process warranty inspections, and train dealer technicians on safe LiFePO4 commissioning.",
        requirements: [
          "Diploma or degree in Electrical / Electronics Engineering",
          "Multimeter, clamp meter, and inverter/BMS diagnostics skills",
          "Valid two-wheeler or four-wheeler driving license",
        ],
        status: "Open",
        posted: day(-4),
      },
      {
        id: "JOB-105",
        title: "Battery Pack Assembly Intern",
        department: "Engineering",
        location: "Pune, Maharashtra",
        type: "Internship",
        experience: "0-1 years",
        summary: "Support cell grading, busbar laser-weld QC, and end-of-line load testing in our Pune assembly facility.",
        requirements: [
          "Final-year B.E./B.Tech or Diploma in Electrical/Mechanical",
          "Interest in EV & stationary energy storage manufacturing",
        ],
        status: "Paused",
        posted: day(-21),
      },
    ] satisfies JobPosting[],
    applications: [
      {
        id: "APP-201",
        jobId: "JOB-101",
        jobTitle: "BMS Firmware Engineer",
        name: "Rohan Kulkarni",
        email: "rohan.k@example.com",
        phone: "+91 98200 11223",
        city: "Pune",
        experience: "3 years",
        portfolio: "https://github.com/rohan-bms",
        note: "Built STM32-based 16S LiFePO4 BMS with CAN telemetry at previous EV startup.",
        stage: "Interview",
        date: day(-5),
      },
      {
        id: "APP-202",
        jobId: "JOB-102",
        jobTitle: "Regional Channel Sales Manager",
        name: "Meera Krishnan",
        email: "meera.krishnan@example.com",
        phone: "+91 98450 33445",
        city: "Bengaluru",
        experience: "5 years",
        note: "Managed 45 solar & inverter dealers across Karnataka.",
        stage: "Reviewing",
        date: day(-3),
      },
      {
        id: "APP-203",
        jobId: "JOB-103",
        jobTitle: "Warehouse & Dispatch Coordinator",
        name: "Saurabh Patil",
        email: "saurabh.p@example.com",
        phone: "+91 97650 77889",
        city: "Pune",
        experience: "2 years",
        note: "Handled daily B2B dispatches and cycle counts in Chakan MIDC.",
        stage: "Applied",
        date: day(-1),
      },
      {
        id: "APP-204",
        jobId: "JOB-104",
        jobTitle: "Field Service & Warranty Technician",
        name: "Arjun Verma",
        email: "arjun.verma@example.com",
        phone: "+91 98110 55667",
        city: "Noida",
        experience: "3 years",
        note: "Certified solar & inverter commissioning technician.",
        stage: "Offer",
        date: day(-2),
      },
    ] satisfies JobApplication[],
  };
}
