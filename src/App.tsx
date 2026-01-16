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

// Shop pages
import ShopLogin from "./pages/shop/ShopLogin";
import ShopRegister from "./pages/shop/ShopRegister";
import ShopDashboard from "./pages/shop/ShopDashboard";
import BrowseMedicines from "./pages/shop/BrowseMedicines";
import Cart from "./pages/shop/Cart";
import ShopOrders from "./pages/shop/ShopOrders";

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
            
            {/* Shop Routes */}
            <Route path="/shop/login" element={<ShopLogin />} />
            <Route path="/shop/register" element={<ShopRegister />} />
            <Route path="/shop/dashboard" element={<ShopDashboard />} />
            <Route path="/shop/browse" element={<BrowseMedicines />} />
            <Route path="/shop/cart" element={<Cart />} />
            <Route path="/shop/orders" element={<ShopOrders />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </CartProvider>
  </QueryClientProvider>
);

export default App;
