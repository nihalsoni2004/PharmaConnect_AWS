import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Plus, Package, Edit, Trash2, Clock, CheckCircle, AlertCircle, ChevronDown, BarChart3, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";
import { medicineService } from "@/Services/amplifyService";
import { useToast } from "@/hooks/use-toast";
import { getPublicUrl } from "@/Services/storage";
import AgencyChatbot from "@/components/AgencyChatbot";
import { AgencyCharts } from "@/components/AgencyCharts";

interface Medicine {
  id: string;
  medicineName: string;
  brandName: string;
  packSize: string; // <<< ADD THIS LINE
  mrp: number;
  sellingPrice: number;
  quantity: number;
  moq: number;
  expiryDate: string;
  imageUrl?: string;
  variants?: any[];
  agencyId: string;
  createdAt: string;
  updatedAt: string;
  owner?: string;
}

// Simulated API service
const medicineServiceMock = {
  fetchMedicines: async (): Promise<Medicine[]> => {
    await new Promise((r) => setTimeout(r, 1000));
    return [
      {
        id: "1",
        medicineName: "Paracetamol 500mg",
        brandName: "Crocin",
        packSize: "1x10 Tablets", // ADDED
        mrp: 25.00,
        sellingPrice: 20.00,
        quantity: 150,
        moq: 10,
        expiryDate: "2025-12-31",
        imageUrl: "",
        variants: [],
        agencyId: "agency-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "2",
        medicineName: "Vitamin C 1000mg",
        brandName: "HealthVit",
        packSize: "60 Tablets", // ADDED
        mrp: 300.00,
        sellingPrice: 250.00,
        quantity: 80,
        moq: 5,
        expiryDate: "2026-06-30",
        imageUrl: "",
        variants: [],
        agencyId: "agency-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "3",
        medicineName: "Amoxicillin 250mg",
        brandName: "MediLife",
        packSize: "1x15 Capsules", // ADDED
        mrp: 120.00,
        sellingPrice: 95.00,
        quantity: 200,
        moq: 20,
        expiryDate: "2025-09-15",
        imageUrl: "",
        variants: [],
        agencyId: "agency-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  },
  deleteMedicine: async (id: string): Promise<void> => {
    await new Promise((r) => setTimeout(r, 800));
  },
};

const AgencyDashboard = () => {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState<Medicine | null>(null);
  const [agencyProfile, setAgencyProfile] = useState<any>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Calculate stats dynamically from actual data
  const stats = useMemo(() => ({
    totalMedicines: medicines.length,
    pendingOrders: 8, // TODO: Replace with actual pending orders data
    completedOrders: 45, // TODO: Replace with actual completed orders data
  }), [medicines.length]);

  // Memoized date formatter
  const formatDate = useMemo(() => {
    return (dateString: string) =>
      new Date(dateString).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  }, []);

  // Update the fetchMedicines function
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const agencyProfile = JSON.parse(localStorage.getItem('agencyProfile') || '{}');
      
      if (!agencyProfile.id) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Agency profile not found. Please login again."
        });
        navigate('/agency/login');
        return;
      }

      console.log('Fetching medicines for agency:', agencyProfile.id);
      const data = await medicineService.getMedicinesByAgency(agencyProfile.id);
      console.log('Fetched medicines:', data);
      
      setMedicines(data || []);
    } catch (error: any) {
      console.error('Error in fetchMedicines:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to fetch medicines"
      });
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  useEffect(() => {
    const profile = JSON.parse(localStorage.getItem('agencyProfile') || '{}');
    setAgencyProfile(profile);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const keys = Array.from(
        new Set((medicines || []).map(m => m.imageUrl).filter(Boolean) as string[])
      ).filter(k => !imageUrls[k]);
      if (keys.length === 0) return;
      const entries = await Promise.all(keys.map(async k => [k, await getPublicUrl(k)] as const));
      if (!cancelled) {
        setImageUrls(prev => ({ ...prev, ...Object.fromEntries(entries) }));
      }
    })();
    return () => { cancelled = true; };
  }, [medicines]);

  const handleEdit = (id: string) =>
    navigate("/agency/add-medicine", { state: { medicineId: id } });

  // Update handleDeleteClick
  const handleDeleteClick = (medicine: Medicine) => {
    setMedicineToDelete(medicine);
    setDeleteDialogOpen(true);
  };

  // Update handleDeleteConfirm
  const handleDeleteConfirm = async () => {
    if (!medicineToDelete) return;
    
    setDeleteLoading(true);
    try {
      await medicineService.deleteMedicine(medicineToDelete.id);
      setMedicines((prev) => prev.filter((m) => m.id !== medicineToDelete.id));
      setDeleteDialogOpen(false);
      toast({
        title: "Success",
        description: "Medicine deleted successfully"
      });
    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete medicine"
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handlePendingOrders = () => {
    navigate("/agency/orders?status=pending");
  };

  const handleCompletedOrders = () => {
    navigate("/agency/orders?status=completed");
  };

  // Add toggle function
  const toggleCardExpand = (id: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar userType="agency" />

      <main className="container mx-auto px-2 py-2">
        {/* Agency Header */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {agencyProfile?.agencyName}
              </h1>
              <p className="text-sm text-gray-500">
                Medicine Inventory • {medicines.length} Products Listed
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => navigate("/agency/profile")}
                variant="outline"
                size="lg"
                title="View Profile"
              >
                <User className="h-5 w-5 mr-2" />
                Profile
              </Button>
              <Button
                onClick={() => navigate("/agency/analytics")}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                size="lg"
              >
                <BarChart3 className="h-5 w-5 mr-2" />
                View Analytics
              </Button>
            </div>
          </div>
        </div>

        {/* Charts Section - Removed */}
        {/* {agencyProfile?.id && <AgencyCharts agencyId={agencyProfile.id} />} */}

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-700 hover:bg-red-100"
            >
              Dismiss
            </Button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="font-semibold text-gray-800 mb-1">No Medicines Yet</h3>
            <p className="text-gray-500 text-sm mb-4">
              Start by adding your first medicine.
            </p>
            <Button
              onClick={() => navigate("/agency/add-medicine")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="mr-2 h-4 w-4" /> Add Medicine
            </Button>
          </div>
        ) : (
          /* Products Grid - 4 columns */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {medicines.map((medicine) => (
              <Card key={medicine.id} className="flex flex-col overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200 h-full">
                <div className="relative">
                  {/* Buttons are now always visible */}
                  <div className="absolute top-2 right-2 flex gap-2 z-10">
                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={() => navigate(`/agency/edit-medicine/${medicine.id}`)}
                      className="bg-white/80 hover:bg-white rounded-full h-8 w-8"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={() => handleDeleteClick(medicine)}
                      className="bg-white/80 hover:bg-red-100 text-red-600 rounded-full h-8 w-8"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Image Section */}
                  <div className="aspect-square bg-gray-100">
                    {medicine.imageUrl ? (
                      <img
                        src={medicine.imageUrl ? imageUrls[medicine.imageUrl] : undefined}
                        alt={medicine.medicineName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Content Section */}
                <CardContent className="p-3 flex-grow flex flex-col">
                  {/* Title - remove flex-1 to avoid extra gap */}
                  <h3 className="font-medium text-gray-900 truncate text-sm leading-snug line-clamp-2">
                    {medicine.medicineName}
                  </h3>

                  {/* Brand + base pack just below title */}
                  <p className="text-xs text-gray-500 mt-1">{medicine.brandName} • {medicine.packSize}</p>

                  {/* Price */}
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xs text-gray-400 line-through">₹{medicine.mrp}</span>
                    <span className="text-sm font-semibold text-gray-900">₹{medicine.sellingPrice}</span>
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-3 gap-1 mt-2">
                    <div className="bg-green-50 rounded px-2 py-1 text-center">
                      <span className="text-[13px] text-green-700 text-opacity-80">Stock: {medicine.quantity}</span>
                    </div>
                    <div className="bg-blue-50 rounded px-2 py-1 text-center">
                      <span className="text-[13px] text-blue-700 text-opacity-80">MOQ: {medicine.moq}</span>
                    </div>
                    <div className="bg-orange-50 rounded px-2 py-1 text-center">
                      <span className="text-[13px] text-orange-700 text-opacity-80">
                        Exp: {new Date(medicine.expiryDate).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Variant chips - always show base chip; reserve fixed height for alignment */}
                  <div className="mt-2 min-h-[26px]">
                    <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                      {/* Base pack chip (always) */}
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-blue-50 text-[11px] text-blue-700 border border-blue-200">
                        {medicine.packSize}
                      </span>

                      {/* Other variant chips (if any) */}
                      {Array.isArray(medicine.variants) && medicine.variants.length > 0 &&
                        medicine.variants.slice(0, 4).map((v, i) => (
                          <span key={i} className="shrink-0 px-2 py-0.5 rounded-full bg-gray-100 text-[11px] text-gray-700 border">
                            {v.packSize}
                          </span>
                        ))
                      }
                      {Array.isArray(medicine.variants) && medicine.variants.length > 4 && (
                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-gray-100 text-[11px] text-gray-700 border">
                          +{medicine.variants.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>

                {/* Variants section - only for items with variants */}
                {medicine.variants && Array.isArray(medicine.variants) && medicine.variants.length > 0 && (
                  <CardFooter className="p-0 border-t">
                    <div className="w-full">
                      <button
                        type="button"
                        onClick={() => toggleCardExpand(medicine.id)}
                        className="w-full flex justify-between items-center p-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                      >
                        <span>Variant Prices</span>
                        <ChevronDown className={`h-4 w-4 transition-transform ${expandedCards.has(medicine.id) ? 'rotate-180' : ''}`} />
                      </button>

                      {expandedCards.has(medicine.id) && (
                        <div className="p-2 border-t bg-gray-50 space-y-2">
                          {/* Base pack as first row */}
                          <div className="text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-blue-700">{medicine.packSize}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-gray-500 line-through">₹{medicine.mrp}</span>
                                <span className="text-green-600 font-semibold">₹{medicine.sellingPrice}</span>
                              </div>
                            </div>
                          </div>

                          {/* Other variants */}
                          {medicine.variants.map((variant, idx) => (
                            <div key={idx} className="text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-800">{variant.packSize}</span>
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-500 line-through">₹{variant.mrp}</span>
                                  <span className="text-green-600 font-semibold">₹{variant.sellingPrice}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Delete Dialog - Keep as is */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this medicine?</AlertDialogTitle>
            <AlertDialogDescription>
              "{medicineToDelete?.medicineName}" will be permanently deleted. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AgencyChatbot />
    </div>
  );
};

export default AgencyDashboard;