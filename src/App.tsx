import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

// Agency pages
import AgencyLogin from "./pages/agency/AgencyLogin";
import AgencyRegister from "./pages/agency/AgencyRegister";
import AgencyDashboard from "./pages/agency/AgencyDashboard";
import AddMedicine from "./pages/agency/AddMedicine";
import AgencyOrders from "./pages/agency/AgencyOrders";
import EditMedicine from "@/pages/agency/EditMedicine";
import AgencyAnalytics from "./pages/agency/AgencyAnalytics";
import AgencyProfile from "./pages/agency/AgencyProfile";

// Shop pages
import ShopLogin from "./pages/shop/ShopLogin";
import ShopRegister from "./pages/shop/ShopRegister";
import ShopDashboard from "./pages/shop/ShopDashboard";
import BrowseMedicines from "./pages/shop/BrowseMedicines";
import Cart from "./pages/shop/Cart";
import ShopOrders from "./pages/shop/ShopOrders";
import ShopAnalytics from "./pages/shop/ShopAnalytics";
import ShopProfile from "./pages/shop/ShopProfile";
import ChatbotPage from "./pages/Chatbot";
import ShopChatbotPage from "./pages/shop/ShopChatbotPage";
import AgencyChatbotPage from "./pages/agency/AgencyChatbotPage";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CartProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />

            {/* Agency Routes */}
            <Route path="/agency/login" element={<AgencyLogin />} />
            <Route path="/agency/register" element={<AgencyRegister />} />
            <Route path="/agency/dashboard" element={<AgencyDashboard />} />
            <Route path="/agency/add-medicine" element={<AddMedicine />} />
            <Route path="/agency/orders" element={<AgencyOrders />} />
            <Route path="/agency/edit-medicine/:id" element={<EditMedicine />} />
            <Route path="/agency/analytics" element={<AgencyAnalytics />} />
            <Route path="/agency/profile" element={<AgencyProfile />} />

            {/* Shop Routes */}
            <Route path="/shop/login" element={<ShopLogin />} />
            <Route path="/shop/register" element={<ShopRegister />} />
            <Route path="/shop/dashboard" element={<ShopDashboard />} />
            <Route path="/shop/browse" element={<BrowseMedicines />} />
            <Route path="/shop/cart" element={<Cart />} />
            <Route path="/shop/orders" element={<ShopOrders />} />
            <Route path="/shop/analytics" element={<ShopAnalytics />} />
            <Route path="/shop/profile" element={<ShopProfile />} />
            <Route path="/shop/chatbot" element={<ShopChatbotPage />} />
            <Route path="/shop/chat" element={<ShopChatbotPage />} />
            <Route path="/agency/chat" element={<AgencyChatbotPage />} />
            <Route path="/chat" element={<ChatbotPage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </CartProvider>
  </QueryClientProvider>
);

export default App;
