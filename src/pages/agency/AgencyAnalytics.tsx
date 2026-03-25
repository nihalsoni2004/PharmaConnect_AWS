import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from 'aws-amplify/auth';
import { getAgencyOrdersByName } from "@/Services/rdsService";
import { medicineService } from "@/Services/amplifyService";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { UnifiedAnalytics } from "@/components/UnifiedAnalytics";

interface AgencyAnalyticsProps {
  agencyId?: string;
}

export const AgencyAnalytics = ({ agencyId: propAgencyId }: AgencyAnalyticsProps) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [agencyId, setAgencyId] = useState(propAgencyId || "");
  const [agencyName, setAgencyName] = useState("");

  useEffect(() => {
    const initAgencyId = async () => {
      try {
        // Get agency profile from localStorage (same as AgencyOrders)
        const storedProfile = localStorage.getItem('agencyProfile');
        const agencyProfile = storedProfile ? JSON.parse(storedProfile) : null;
        
        if (agencyProfile && agencyProfile.agencyName) {
          console.log('Agency Analytics - Using agencyProfile:', agencyProfile);
          setAgencyId(agencyProfile.id || '');
          setAgencyName(agencyProfile.agencyName);
        } else if (propAgencyId) {
          console.log('Agency Analytics - Using prop agencyId:', propAgencyId);
          setAgencyId(propAgencyId);
          // Try to get name from somewhere
        } else {
          // Fallback to Cognito
          const user = await getCurrentUser();
          if (user && user.userId) {
            console.log('Agency Analytics - Using Cognito userId:', user.userId);
            setAgencyId(user.userId);
          } else {
            console.warn('Agency Analytics - No agency ID found');
            navigate('/agency/login');
          }
        }
      } catch (error) {
        console.error('Agency Analytics - Error getting user:', error);
        navigate('/agency/login');
      }
    };
    
    initAgencyId();
  }, [propAgencyId, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!agencyName) {
        console.warn('Agency Analytics - No agency name found, waiting...');
        return;
      }
      
      console.log('==========================================');
      console.log('AGENCY ANALYTICS - FETCH DATA STARTED');
      console.log('Agency ID:', agencyId);
      console.log('Agency Name:', agencyName);
      console.log('API URL:', import.meta.env.VITE_RDS_API_URL || 'http://localhost:3001/api');
      console.log('==========================================');
      
      setLoading(true);
      try {
        console.log('Agency Analytics - Calling getAgencyOrdersByName and medicineService...');
        const [ordersData, medicinesData] = await Promise.all([
          getAgencyOrdersByName(agencyName).catch((err) => { 
            console.error('ERROR fetching orders by name:', err); 
            console.error('Error details:', { message: err.message, stack: err.stack });
            return []; 
          }),
          medicineService.getMedicinesByAgency(agencyId).catch((err) => { 
            console.error('ERROR fetching medicines:', err); 
            console.error('Error details:', { message: err.message, stack: err.stack });
            return []; 
          }),
        ]);

        console.log('Agency Analytics - Orders received:', ordersData);
        console.log('Agency Analytics - Orders count:', ordersData?.length || 0);
        console.log('Agency Analytics - Medicines received:', medicinesData);
        console.log('Agency Analytics - Medicines count:', medicinesData?.length || 0);
        
        // Ensure we have arrays
        const ordersArray = Array.isArray(ordersData) ? ordersData : [];
        const medicinesArray = Array.isArray(medicinesData) ? medicinesData : [];
        
        console.log('Agency Analytics - Final orders:', ordersArray.length);
        console.log('Agency Analytics - Final medicines:', medicinesArray.length);
        
        setOrders(ordersArray);
        setMedicines(medicinesArray);
        console.log('Agency Analytics - Data set successfully');
      } catch (error) {
        console.error('Agency Analytics - Error in fetchData:', error);
      } finally {
        setLoading(false);
      }
    };

    if (agencyName) fetchData();
  }, [agencyId, agencyName]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar userType="agency" />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate("/agency/dashboard")}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">Comprehensive insights into your business performance</p>
          </div>
        </div>

        {/* Unified Analytics Component */}
        <UnifiedAnalytics 
          type="agency"
          orders={orders}
          medicines={medicines}
          loading={loading}
        />
      </main>
    </div>
  );
};

export default AgencyAnalytics;
