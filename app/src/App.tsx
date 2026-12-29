import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { config } from "./lib/config";
import { PortalShell, type NavItem } from "./components/layout/PortalShell";
import { StoreLayout } from "./features/storefront/StoreLayout";
import { Home } from "./features/storefront/Home";
import { Shop } from "./features/storefront/Shop";
import { ProductDetail } from "./features/storefront/ProductDetail";
import { CartPage } from "./features/storefront/CartPage";
import { CheckoutPage } from "./features/storefront/CheckoutPage";
import { OrderPage } from "./features/storefront/OrderPage";
import { TrackPage } from "./features/storefront/TrackPage";
import { DealersPage } from "./features/storefront/DealersPage";
import { ContactPage } from "./features/storefront/ContactPage";
import { BackupCalculatorPage } from "./features/storefront/BackupCalculatorPage";
import { NotFound } from "./features/storefront/NotFound";

const CrmDashboard = lazy(() => import("./features/crm/CrmDashboard").then((m) => ({ default: m.CrmDashboard })));
const Pipeline = lazy(() => import("./features/crm/Pipeline").then((m) => ({ default: m.Pipeline })));
const Leads = lazy(() => import("./features/crm/Leads").then((m) => ({ default: m.Leads })));
const Quotations = lazy(() => import("./features/crm/Quotations").then((m) => ({ default: m.Quotations })));
const CrmDealers = lazy(() => import("./features/crm/Dealers").then((m) => ({ default: m.Dealers })));
const Warranty = lazy(() => import("./features/crm/Warranty").then((m) => ({ default: m.Warranty })));
const Team = lazy(() => import("./features/crm/Team").then((m) => ({ default: m.Team })));

const DealerPortalLayout = lazy(() =>
  import("./features/portal/DealerPortalLayout").then((m) => ({ default: m.DealerPortalLayout })),
);
const PortalOverview = lazy(() => import("./features/portal/PortalOverview").then((m) => ({ default: m.PortalOverview })));
const PlaceOrder = lazy(() => import("./features/portal/PlaceOrder").then((m) => ({ default: m.PlaceOrder })));
const PortalOrders = lazy(() => import("./features/portal/PortalOrders").then((m) => ({ default: m.PortalOrders })));
const PortalWarranty = lazy(() => import("./features/portal/PortalWarranty").then((m) => ({ default: m.PortalWarranty })));
const PriceList = lazy(() => import("./features/portal/PriceList").then((m) => ({ default: m.PriceList })));

const ErpOverview = lazy(() => import("./features/erp/ErpOverview").then((m) => ({ default: m.ErpOverview })));
const ErpOrders = lazy(() => import("./features/erp/ErpOrders").then((m) => ({ default: m.ErpOrders })));
const ErpInventory = lazy(() => import("./features/erp/ErpInventory").then((m) => ({ default: m.ErpInventory })));
const ErpPurchasing = lazy(() => import("./features/erp/ErpPurchasing").then((m) => ({ default: m.ErpPurchasing })));
const ErpMovements = lazy(() => import("./features/erp/ErpMovements").then((m) => ({ default: m.ErpMovements })));
const ErpReports = lazy(() => import("./features/erp/ErpReports").then((m) => ({ default: m.ErpReports })));

const crmNav: NavItem[] = [
  { to: "/crm", label: "Dashboard", end: true },
  { to: "/crm/pipeline", label: "Pipeline" },
  { to: "/crm/leads", label: "Leads" },
  { to: "/crm/quotations", label: "Quotations" },
  { to: "/crm/dealers", label: "Dealers" },
  { to: "/crm/warranty", label: "Warranty" },
  { to: "/crm/team", label: "Team" },
];

const erpNav: NavItem[] = [
  { to: "/erp", label: "Overview", end: true },
  { to: "/erp/orders", label: "Orders" },
  { to: "/erp/inventory", label: "Inventory" },
  { to: "/erp/purchasing", label: "Purchasing" },
  { to: "/erp/movements", label: "Stock log" },
  { to: "/erp/reports", label: "Reports" },
];

function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    let title = config.brand + " " + config.tagline;
    if (pathname.startsWith("/crm")) title = "CRM and sales";
    else if (pathname.startsWith("/portal")) title = "Dealer portal";
    else if (pathname.startsWith("/erp")) title = "Inventory and orders";
    else if (pathname === "/shop" || pathname.startsWith("/shop/")) title = "Battery range";
    else if (pathname === "/cart") title = "Your cart";
    else if (pathname === "/checkout") title = "Checkout";
    else if (pathname.startsWith("/order/") || pathname === "/track") title = "Order tracking";
    else if (pathname === "/dealers") title = "Find a dealer";
    else if (pathname === "/contact") title = "Get a quote";
    else if (pathname === "/backup-calculator") title = "Backup sizer";
    document.title = title === config.brand + " " + config.tagline ? title : `${title} | ${config.brand}`;
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <DocumentTitle />
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
        <Routes>
          <Route path="/" element={<StoreLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="shop/:slug" element={<ProductDetail />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order/:id" element={<OrderPage />} />
            <Route path="track" element={<TrackPage />} />
            <Route path="dealers" element={<DealersPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="backup-calculator" element={<BackupCalculatorPage />} />
          </Route>

          <Route path="/crm" element={<PortalShell name="CRM and sales" nav={crmNav} />}>
            <Route index element={<CrmDashboard />} />
            <Route path="pipeline" element={<Pipeline />} />
            <Route path="leads" element={<Leads />} />
            <Route path="quotations" element={<Quotations />} />
            <Route path="dealers" element={<CrmDealers />} />
            <Route path="warranty" element={<Warranty />} />
            <Route path="team" element={<Team />} />
          </Route>

          <Route path="/portal" element={<DealerPortalLayout />}>
            <Route index element={<PortalOverview />} />
            <Route path="order" element={<PlaceOrder />} />
            <Route path="orders" element={<PortalOrders />} />
            <Route path="warranty" element={<PortalWarranty />} />
            <Route path="prices" element={<PriceList />} />
          </Route>

          <Route path="/erp" element={<PortalShell name="Inventory and orders" nav={erpNav} />}>
            <Route index element={<ErpOverview />} />
            <Route path="orders" element={<ErpOrders />} />
            <Route path="inventory" element={<ErpInventory />} />
            <Route path="purchasing" element={<ErpPurchasing />} />
            <Route path="movements" element={<ErpMovements />} />
            <Route path="reports" element={<ErpReports />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
