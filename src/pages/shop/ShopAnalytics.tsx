import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from 'aws-amplify/auth';
import { getShopOrders } from "@/Services/rdsService";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { UnifiedAnalytics } from "@/components/UnifiedAnalytics";

interface ShopAnalyticsProps {
  shopId?: string;
}

export const ShopAnalytics = ({ shopId: propShopId }: ShopAnalyticsProps) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [shopId, setShopId] = useState(propShopId || "");

  useEffect(() => {
    const initShopId = async () => {
      try {
        // Try to get from Cognito user (same as ShopOrders)
        const user = await getCurrentUser();
        if (user && user.userId) {
          console.log('Shop Analytics - Using Cognito userId:', user.userId);
          setShopId(user.userId);
        } else if (propShopId) {
          console.log('Shop Analytics - Using prop shopId:', propShopId);
          setShopId(propShopId);
        } else {
          // Fallback to localStorage
          const profile = JSON.parse(localStorage.getItem('shopProfile') || '{}');
          if (profile.id) {
            console.log('Shop Analytics - Using localStorage profile.id:', profile.id);
            setShopId(profile.id);
          } else {
            console.warn('Shop Analytics - No shop ID found');
            navigate('/shop/login');
          }
        }
      } catch (error) {
        console.error('Shop Analytics - Error getting user:', error);
        // Try localStorage as fallback
        const profile = JSON.parse(localStorage.getItem('shopProfile') || '{}');
        if (profile.id) {
          console.log('Shop Analytics - Fallback to localStorage:', profile.id);
          setShopId(profile.id);
        } else {
          navigate('/shop/login');
        }
      }
    };
    
    initShopId();
  }, [propShopId, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!shopId) {
        console.warn('Shop Analytics - No shop ID found');
        return;
      }
      
      console.log('==========================================');
      console.log('SHOP ANALYTICS - FETCH DATA STARTED');
      console.log('Shop ID:', shopId);
      console.log('API URL:', import.meta.env.VITE_RDS_API_URL || 'http://localhost:3001/api');
      console.log('==========================================');
      
      setLoading(true);
      try {
        console.log('Shop Analytics - Calling getShopOrders...');
        const ordersData = await getShopOrders(shopId).catch((err) => { 
          console.error('ERROR fetching shop orders:', err); 
          console.error('Error details:', { message: err.message, stack: err.stack });
          return []; 
        });
        console.log('Shop Analytics - Orders received:', ordersData);
        console.log('Shop Analytics - Orders count:', ordersData?.length || 0);
        
        setOrders(ordersData);
        console.log('Shop Analytics - Data set successfully');
      } catch (error) {
        console.error('Shop Analytics - Error in fetchData:', error);
      } finally {
        setLoading(false);
      }
    };

    if (shopId) fetchData();
  }, [shopId]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-teal-50 via-white to-blue-50">
      <Navbar userType="shop" />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate("/shop/dashboard")}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
              Purchase Analytics
            </h1>
            <p className="text-muted-foreground mt-2">Track your purchasing patterns and spending insights</p>
          </div>
        </div>

        {/* Unified Analytics Component */}
        <UnifiedAnalytics 
          type="shop"
          orders={orders}
          loading={loading}
        />
      </main>
    </div>
  );
};

export default ShopAnalytics;
