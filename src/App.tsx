import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { RoleProvider } from "@/context/RoleContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import AdminManagement from "./pages/AdminManagement";
import Auth from "./pages/Auth";
import Categories from "./pages/Categories";
import Dashboard from "./pages/Dashboard";
import DeliveryPartnerDetail from "./pages/DeliveryPartnerDetail";
import DeliveryPartners from "./pages/DeliveryPartners";
import Logs from "./pages/Logs";
import NotFound from "./pages/NotFound";
import Notifications from "./pages/Notifications";
import OrderDetail from "./pages/OrderDetail";
import Orders from "./pages/Orders";
import CreatePackingBag from "./pages/packing-bags/CreatePackingBag";
import InstallmentPayments from "./pages/packing-bags/InstallmentPayments";
import PackingBagOrders from "./pages/packing-bags/PackingBagOrders";
import PackingBagProducts from "./pages/packing-bags/PackingBagProducts";
import Payments from "./pages/Payments";
import DeliveryPayouts from "./pages/payments/DeliveryPayouts";
import ExpensesPage from "./pages/payments/ExpensesPage";
import PaymentsDashboard from "./pages/payments/PaymentsDashboard";
import RefundRequests from "./pages/payments/RefundRequests";
import VendorPayouts from "./pages/payments/VendorPayouts";
import VendorSubscriptions from "./pages/payments/VendorSubscriptions";
import BroadcastDetails from "./pages/payments/BroadcastDetails";
import WalletPage from "./pages/payments/WalletPage";
import Products from "./pages/Products";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import Support from "./pages/Support";
import UserDetail from "./pages/UserDetail";
import Users from "./pages/Users";
import VendorDetail from "./pages/VendorDetail";
import VendorPaymentSummary from "./pages/VendorPaymentSummary";
import Vendors from "./pages/Vendors";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      retry: 3,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <RoleProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/auth" element={<Auth />} />
                <Route path="/" element={<Layout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="users" element={<Users />} />
                  <Route path="users/:id" element={<UserDetail />} />
                  <Route path="vendors" element={<Vendors />} />
                  <Route path="vendors/:id" element={<VendorDetail />} />
                  <Route
                    path="delivery-partners"
                    element={<DeliveryPartners />}
                  />
                  
                  <Route
                    path="delivery-partners/:id"
                    element={<DeliveryPartnerDetail />}
                  />
                  <Route path="orders" element={<Orders />} />
                  <Route path="orders/:id" element={<OrderDetail />} />

                  <Route path="payments" element={<Payments />} />
                  <Route
                    path="payments/dashboard"
                    element={<PaymentsDashboard />}
                  />
                  <Route path="payments/wallet" element={<WalletPage />} />
                  <Route
                    path="payments/vendor-payouts"
                    element={<VendorPayouts />}
                  />
                  <Route
                    path="payments/vendor-subscriptions"
                    element={<VendorSubscriptions />}
                  />
                  <Route
                    path="vendor-subscriptions"
                    element={<VendorSubscriptions />}
                  />
                  <Route
                    path="payments/subscription-broadcasts/:id"
                    element={<BroadcastDetails />}
                  />
                  <Route
                    path="payments/transactions"
                    element={<VendorSubscriptions defaultTab="broadcasts" />}
                  />
                  <Route
                    path="payments/delivery-payouts"
                    element={<DeliveryPayouts />}
                  />
                  <Route path="payments/refunds" element={<RefundRequests />} />
                  <Route path="payments/expenses" element={<ExpensesPage />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="products" element={<Products />} />
                  <Route path="reviews" element={<Reviews />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="settings" element={<Settings />} />
                  <Route
                    path="admin-management"
                    element={<AdminManagement />}
                  />
                  <Route path="logs" element={<Logs />} />
                  <Route path="support" element={<Support />} />
                  <Route
                    path="packing-bags/create"
                    element={<CreatePackingBag />}
                  />
                  <Route
                    path="packing-bags/products"
                    element={<PackingBagProducts />}
                  />
                  <Route
                    path="packing-bags/orders"
                    element={<PackingBagOrders />}
                  />
                  <Route
                    path="packing-bags/installments"
                    element={<InstallmentPayments />}
                  />
                  <Route
                    path="packing-bags/vendor-summary"
                    element={<VendorPaymentSummary />}
                  />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </RoleProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
