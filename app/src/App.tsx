import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { config } from "./lib/config";
import { PortalShell, type NavGroup } from "./components/layout/PortalShell";
import { RequireAuth } from "./features/auth/RequireAuth";
import { SignInPage } from "./features/auth/SignInPage";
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
import { CareersPage } from "./features/storefront/CareersPage";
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
const AdminCareers = lazy(() => import("./features/admin/AdminCareers").then((m) => ({ default: m.AdminCareers })));

const adminNavGroups: NavGroup[] = [
  {
    label: "CRM & Sales",
    items: [
      { to: "/admin", label: "Dashboard", end: true },
      { to: "/admin/pipeline", label: "Pipeline" },
      { to: "/admin/leads", label: "Leads" },
      { to: "/admin/quotations", label: "Quotations" },
      { to: "/admin/dealers", label: "Dealers" },
      { to: "/admin/warranty", label: "Warranty" },
      { to: "/admin/team", label: "Team" },
      { to: "/admin/careers", label: "Careers" },
    ],
  },
  {
    label: "Inventory & Orders",
    items: [
      { to: "/admin/overview", label: "Operations" },
      { to: "/admin/orders", label: "Orders" },
      { to: "/admin/inventory", label: "Inventory" },
      { to: "/admin/purchasing", label: "Purchasing" },
      { to: "/admin/movements", label: "Stock log" },
      { to: "/admin/reports", label: "Reports" },
    ],
  },
];

function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    let title = config.brand + " " + config.tagline;
    if (pathname === "/login" || pathname === "/admin/login" || pathname === "/portal/login") title = "Sign in";
    else if (pathname.startsWith("/admin")) title = "Admin panel";
    else if (pathname.startsWith("/portal")) title = "Dealer portal";
    else if (pathname === "/shop" || pathname.startsWith("/shop/")) title = "Battery range";
    else if (pathname === "/cart") title = "Your cart";
    else if (pathname === "/checkout") title = "Checkout";
    else if (pathname.startsWith("/order/") || pathname === "/track") title = "Order tracking";
    else if (pathname === "/dealers") title = "Find a dealer";
    else if (pathname === "/contact") title = "Get a quote";
    else if (pathname === "/careers") title = "Careers";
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
            <Route path="careers" element={<CareersPage />} />
            <Route path="backup-calculator" element={<BackupCalculatorPage />} />
          </Route>

          <Route path="/login" element={<SignInPage defaultTab="admin" />} />
          <Route path="/admin/login" element={<SignInPage defaultTab="admin" />} />
          <Route path="/portal/login" element={<SignInPage defaultTab="dealer" />} />

          <Route
            path="/admin"
            element={
              <RequireAuth role="admin" loginPath="/admin/login">
                <PortalShell name="Admin panel" groups={adminNavGroups} />
              </RequireAuth>
            }
          >
            <Route index element={<CrmDashboard />} />
            <Route path="pipeline" element={<Pipeline />} />
            <Route path="leads" element={<Leads />} />
            <Route path="quotations" element={<Quotations />} />
            <Route path="dealers" element={<CrmDealers />} />
            <Route path="warranty" element={<Warranty />} />
            <Route path="team" element={<Team />} />
            <Route path="careers" element={<AdminCareers />} />
            <Route path="overview" element={<ErpOverview />} />
            <Route path="orders" element={<ErpOrders />} />
            <Route path="inventory" element={<ErpInventory />} />
            <Route path="purchasing" element={<ErpPurchasing />} />
            <Route path="movements" element={<ErpMovements />} />
            <Route path="reports" element={<ErpReports />} />
          </Route>

          <Route
            path="/portal"
            element={
              <RequireAuth role="dealer" loginPath="/portal/login">
                <DealerPortalLayout />
              </RequireAuth>
            }
          >
            <Route index element={<PortalOverview />} />
            <Route path="order" element={<PlaceOrder />} />
            <Route path="orders" element={<PortalOrders />} />
            <Route path="warranty" element={<PortalWarranty />} />
            <Route path="prices" element={<PriceList />} />
          </Route>

          {/* Legacy portal URL redirects */}
          <Route path="/crm" element={<Navigate to="/admin" replace />} />
          <Route path="/crm/pipeline" element={<Navigate to="/admin/pipeline" replace />} />
          <Route path="/crm/leads" element={<Navigate to="/admin/leads" replace />} />
          <Route path="/crm/quotations" element={<Navigate to="/admin/quotations" replace />} />
          <Route path="/crm/dealers" element={<Navigate to="/admin/dealers" replace />} />
          <Route path="/crm/warranty" element={<Navigate to="/admin/warranty" replace />} />
          <Route path="/crm/team" element={<Navigate to="/admin/team" replace />} />
          <Route path="/erp" element={<Navigate to="/admin/overview" replace />} />
          <Route path="/erp/orders" element={<Navigate to="/admin/orders" replace />} />
          <Route path="/erp/inventory" element={<Navigate to="/admin/inventory" replace />} />
          <Route path="/erp/purchasing" element={<Navigate to="/admin/purchasing" replace />} />
          <Route path="/erp/movements" element={<Navigate to="/admin/movements" replace />} />
          <Route path="/erp/reports" element={<Navigate to="/admin/reports" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
