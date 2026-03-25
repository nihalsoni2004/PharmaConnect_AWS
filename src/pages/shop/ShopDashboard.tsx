import { useState, useEffect } from 'react';
import { Package, ChevronDown, ChevronLeft, Plus, Minus, MessageCircle, Bot, BarChart3, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Navbar from '@/components/Navbar';
import { useCart } from '@/contexts/CartContext';
import { medicineService } from '@/Services/amplifyService';
import { Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { getPublicUrl } from "@/Services/storage";
import RetailerChatbot from "@/components/RetailerChatbot";
import { ShopCharts } from "@/components/ShopCharts";


interface Agency {
  id: string;
  agencyName: string;
  email: string;
  phone: string;         // Changed from phoneNumber
  address: string;
  city: string;
  state: string;         // Added missing field
  pincode: string;       // Added missing field
  medicineCount?: number;
}

interface Variant {
  packSize: string;
  mrp: number;
  sellingPrice: number;
}

interface Medicine {
  id: string;
  medicineName: string;
  brandName: string;
  packSize: string;
  mrp: number;
  sellingPrice: number;
  quantity: number;
  moq: number;
  expiryDate: string;
  imageUrl?: string;
  variants?: Variant[];
  agencyId: string;
  agency?: Agency;
}

const ShopDashboard = () => {
  const navigate = useNavigate();
  // Cart (typed as any to avoid compile issues if context shape differs)
  const cart = useCart() as any;
  const { toast } = useToast();

  const [view, setView] = useState<'agencies' | 'medicines'>('medicines');
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgencyId, setSelectedAgencyId] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [shopName, setShopName] = useState('');
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [openAddFor, setOpenAddFor] = useState<string | null>(null);
  const [selectedSets, setSelectedSets] = useState<Record<string, number>>({});
  const [shopProfile, setShopProfile] = useState<any>(null);
  const [selectedSellers, setSelectedSellers] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const profile = JSON.parse(localStorage.getItem('shopProfile') || '{}');
        setShopName(profile.shopName || '');
        setShopProfile(profile);

        const [medicinesData, agenciesData] = await Promise.all([
          medicineService.getAllMedicines(),
          medicineService.getAllAgencies()
        ]);

        const medicinesByAgency = medicinesData.reduce((acc: any, m: any) => {
          acc[m.agencyId] = (acc[m.agencyId] || 0) + 1;
          return acc;
        }, {});
        const agenciesWithCount = agenciesData.map((a: any) => ({
          ...a,
          medicineCount: medicinesByAgency[a.id] || 0
        }));

        setMedicines(medicinesData || []);
        setAgencies(agenciesWithCount || []);
      } catch (error: any) {
        console.error('Error fetching data:', error);
        toast({ variant: 'destructive', title: 'Error', description: error.message || 'Failed to load data' });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  // Resolve and cache S3 image URLs (same as AgencyDashboard)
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

  const toggleCardExpand = (id: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filteredMedicines = selectedAgencyId
    ? medicines.filter(m => m.agencyId === selectedAgencyId)
    : medicines;

  // Group medicines by name+brand for seller dropdown
  const groupedMedicines = filteredMedicines.reduce((acc: Record<string, Medicine[]>, med) => {
    const key = `${med.medicineName.toLowerCase()}-${med.brandName.toLowerCase()}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(med);
    return acc;
  }, {});

  const handleAddClick = (medicineId: string, moq: number) => {
    if (openAddFor === medicineId) {
      setOpenAddFor(null);
    } else {
      setOpenAddFor(medicineId);
      // Initialize sets to 1 if not already set
      if (!selectedSets[medicineId]) {
        setSelectedSets(prev => ({ ...prev, [medicineId]: 1 }));
      }
    }
  };

  const handleSetsChange = (medicineId: string, delta: number) => {
    setSelectedSets(prev => ({
      ...prev,
      [medicineId]: Math.max(1, (prev[medicineId] || 1) + delta)
    }));
  };

  const getSetsForMedicine = (medicineId: string) => selectedSets[medicineId] || 1;

  const addItemToCart = (med: Medicine, v: Variant | null) => {
    // Find the agency name from the agencies list or use the embedded agency
    const agencyName = med.agency?.agencyName || agencies.find(a => a.id === med.agencyId)?.agencyName || 'Unknown Agency';
    const sets = getSetsForMedicine(med.id);
    const moq = med.moq || 24;
    const quantity = sets * moq;

    const payload = {
      medicineId: med.id,
      medicineName: med.medicineName,
      brandName: med.brandName,
      image: med.imageUrl ? (imageUrls[med.imageUrl] || med.imageUrl) : '',
      variant: v ? v.packSize : med.packSize,
      price: v ? v.sellingPrice : med.sellingPrice,
      quantity: quantity,
      agencyId: med.agencyId,
      agencyName: agencyName,
      moq: moq,
    };
    try {
      cart?.addToCart?.(payload);
      toast({ title: 'Added to cart', description: `${payload.medicineName} • ${payload.variant} • Qty: ${quantity}` });
      setOpenAddFor(null);
      // Reset sets for this medicine
      setSelectedSets(prev => ({ ...prev, [med.id]: 1 }));
    } catch {
      toast({ variant: 'destructive', title: 'Cart error', description: 'Unable to add item.' });
    }
  };



  return (
    <div className="min-h-screen bg-background">
      <Navbar userType="shop" />

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="text-center flex-1">
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {shopName}</h1>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => navigate("/shop/profile")}
              variant="outline"
              size="lg"
              title="View Profile"
            >
              <User className="h-5 w-5 mr-2" />
              Profile
            </Button>
            <Button
              onClick={() => navigate("/shop/analytics")}
              className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white shadow-lg"
              size="lg"
            >
              <BarChart3 className="h-5 w-5 mr-2" />
              View Analytics
            </Button>
          </div>
        </div>

        {/* AI Assistant Card */}
        <Card
          className="mb-6 cursor-pointer hover:shadow-lg transition-all bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/30"
          onClick={() => navigate('/shop/chatbot')}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    AI Shopping Assistant
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-medium">NEW</span>
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Ask about your cart, orders, and get instant answers powered by AI
                  </p>
                </div>
              </div>
              <Button className="gap-2">
                <MessageCircle className="h-4 w-4" />
                Open Chat
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Charts Section - Removed */}
        {/* {shopProfile?.id && <ShopCharts shopId={shopProfile.id} />} */}

        <div className="mb-6">
          <Tabs defaultValue="medicines" className="w-full" onValueChange={(v) => {
            setView(v as 'agencies' | 'medicines');
            setSelectedAgencyId(null);
          }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="medicines">All Medicines</TabsTrigger>
              <TabsTrigger value="agencies">By Agency</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {view === 'agencies' && !selectedAgencyId && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {agencies.map((agency) => (
                  <Card
                    key={agency.id}
                    className="cursor-pointer hover:shadow-lg transition-all group bg-teal-100/40"
                    onClick={() => setSelectedAgencyId(agency.id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl font-semibold text-gray-900">
                            {agency.agencyName}
                          </CardTitle>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 pt-0">
                      {/* Contact Info */}
                      <div className="space-y-3">
                        {/* Phone */}
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span className="text-sm text-gray-600">{agency.phone}</span>
                        </div>

                        {/* Email */}
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="text-sm text-gray-600">{agency.email}</span>
                        </div>

                        {/* Full Address in one line */}
                        <div className="flex items-start gap-2">
                          <svg className="w-4 h-4 text-teal-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-sm text-gray-600">
                            {[agency.address, agency.city, agency.state, agency.pincode]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </div>
                      </div>

                      {/* Products Count Card */}
                      <div className="bg-white rounded-lg p-4 mt-4 border border-teal-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900">Total Products</p>
                            <p className="text-2xl font-bold text-teal-600 mt-1">{agency.medicineCount}</p>
                          </div>
                          <Button
                            className="bg-teal-50 text-teal-600 hover:bg-teal-100 border border-teal-200"
                            variant="ghost"
                          >
                            View All
                            <ChevronLeft className="h-4 w-4 ml-1 rotate-180" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {(view === 'medicines' || selectedAgencyId) && (
              <div>
                {selectedAgencyId && (
                  <button
                    onClick={() => setSelectedAgencyId(null)}
                    className="mb-4 flex items-center text-sm text-blue-600 hover:text-blue-800"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back to Agencies
                  </button>
                )}

                {/* Grid same as AgencyDashboard */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Object.entries(groupedMedicines).map(([key, meds]) => {
                    const medicine = meds[0]; // Use first medicine for display
                    const hasSellers = meds.length > 1;
                    const groupKey = `${medicine.medicineName}-${medicine.brandName}`;
                    const selectedSellerId = selectedSellers[groupKey] || medicine.id;
                    const selectedMedicine = meds.find(m => m.id === selectedSellerId) || medicine;

                    return (<Card key={key} className="flex flex-col overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200 h-full relative">
                      {/* Top-right ADD button */}
                      <div className="absolute top-2 right-2 z-10">
                        <Button
                          size="sm"
                          className="h-8 px-3 bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleAddClick(selectedMedicine.id, selectedMedicine.moq)}
                        >
                          ADD
                        </Button>
                      </div>

                      {/* Image Section with overlapping agency banner */}
                      <div className="relative aspect-square bg-gray-100">
                        {selectedMedicine.imageUrl ? (
                          <img
                            src={selectedMedicine.imageUrl ? imageUrls[selectedMedicine.imageUrl] : undefined}
                            alt={selectedMedicine.medicineName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        )}

                        {/* Agency banner overlay */}
                        <div className="absolute bottom-2 left-2 right-2 bg-gradient-to-r from-teal-800/80 via-teal-700/75 to-teal-600/80 backdrop-blur-sm shadow-sm px-2 py-0.5 rounded-sm">
                          <p className="text-white text-[11px] font-medium truncate">
                            {selectedMedicine.agency?.agencyName}, {selectedMedicine.agency?.city}
                            {hasSellers && meds.length > 1 && (
                              <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-[9px] font-bold bg-white/20 rounded-full border border-white/40">
                                +{meds.length - 1}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Content (mirrors AgencyDashboard) */}
                      <CardContent className="p-3 flex-grow flex flex-col">
                        <h3 className="font-medium text-gray-900 truncate text-sm leading-snug line-clamp-2">
                          {selectedMedicine.medicineName}
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">{selectedMedicine.brandName} • {selectedMedicine.packSize}</p>

                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-xs text-gray-400 line-through">₹{selectedMedicine.mrp}</span>
                          <span className="text-sm font-semibold text-gray-900">₹{selectedMedicine.sellingPrice}</span>
                        </div>

                        <div className="grid grid-cols-3 gap-1 mt-2">
                          <div className="bg-green-50 rounded px-2 py-1 text-center">
                            <span className="text-[13px] text-green-700 text-opacity-80">Stock: {selectedMedicine.quantity}</span>
                          </div>
                          <div className="bg-blue-50 rounded px-2 py-1 text-center">
                            <span className="text-[13px] text-blue-700 text-opacity-80">MOQ: {selectedMedicine.moq}</span>
                          </div>
                          <div className="bg-orange-50 rounded px-2 py-1 text-center">
                            <span className="text-[13px] text-orange-700 text-opacity-80">
                              Exp: {new Date(selectedMedicine.expiryDate).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })}
                            </span>
                          </div>
                        </div>

                        {/* Chip row: base first, then variants */}
                        <div className="mt-2 min-h-[26px]">
                          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                            <span className="shrink-0 px-2 py-0.5 rounded-full bg-blue-50 text-[11px] text-blue-700 border border-blue-200">
                              {selectedMedicine.packSize}
                            </span>
                            {Array.isArray(selectedMedicine.variants) && selectedMedicine.variants.length > 0 &&
                              selectedMedicine.variants.slice(0, 4).map((v, i) => (
                                <span key={i} className="shrink-0 px-2 py-0.5 rounded-full bg-gray-100 text-[11px] text-gray-700 border">
                                  {v.packSize}
                                </span>
                              ))
                            }
                            {Array.isArray(selectedMedicine.variants) && selectedMedicine.variants.length > 4 && (
                              <span className="shrink-0 px-2 py-0.5 rounded-full bg-gray-100 text-[11px] text-gray-700 border">
                                +{selectedMedicine.variants.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>

                      {/* Seller Selection (if multiple sellers) */}
                      {hasSellers && (
                        <CardFooter className="p-0 border-t">
                          <div className="w-full">
                            <button
                              type="button"
                              onClick={() => toggleCardExpand(`sellers-${key}`)}
                              className="w-full flex justify-between items-center p-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                            >
                              <span>View Sellers ({meds.length})</span>
                              <ChevronDown className={`h-4 w-4 transition-transform ${expandedCards.has(`sellers-${key}`) ? 'rotate-180' : ''}`} />
                            </button>

                            {expandedCards.has(`sellers-${key}`) && (
                              <div className="p-2 border-t bg-gray-50 space-y-1">
                                {meds.map((med) => (
                                  <div 
                                    key={med.id} 
                                    className={`text-xs p-1.5 rounded cursor-pointer ${selectedMedicine.id === med.id ? 'bg-blue-100 border border-blue-300' : 'bg-white hover:bg-gray-100'}`}
                                    onClick={() => {
                                      setSelectedSellers(prev => ({ ...prev, [groupKey]: med.id }));
                                      // Also close the add popup when changing seller
                                      if (openAddFor === selectedMedicine.id) {
                                        setOpenAddFor(null);
                                      }
                                    }}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-medium text-gray-800">{med.agency?.agencyName}</span>
                                      <span className="text-green-600 font-semibold">₹{med.sellingPrice}</span>
                                    </div>
                                    <div className="text-[10px] text-gray-500 mt-0.5">
                                      MOQ: {med.moq} • Stock: {med.quantity}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </CardFooter>
                      )}

                      {/* Variant Prices section (collapsible like Agency) */}
                      {selectedMedicine.variants && Array.isArray(selectedMedicine.variants) && selectedMedicine.variants.length > 0 && (
                        <CardFooter className="p-0 border-t">
                          <div className="w-full">
                            <button
                              type="button"
                              onClick={() => toggleCardExpand(selectedMedicine.id)}
                              className="w-full flex justify-between items-center p-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                            >
                              <span>Variant Prices</span>
                              <ChevronDown className={`h-4 w-4 transition-transform ${expandedCards.has(selectedMedicine.id) ? 'rotate-180' : ''}`} />
                            </button>

                            {expandedCards.has(selectedMedicine.id) && (
                              <div className="p-2 border-t bg-gray-50 space-y-2">
                                {/* Base pack first */}
                                <div className="text-xs">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold text-blue-700">{selectedMedicine.packSize}</span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-gray-500 line-through">₹{selectedMedicine.mrp}</span>
                                      <span className="text-green-600 font-semibold">₹{selectedMedicine.sellingPrice}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Other variants */}
                                {selectedMedicine.variants.map((v, idx) => (
                                  <div key={idx} className="text-xs">
                                    <div className="flex items-center justify-between">
                                      <span className="font-medium text-gray-800">{v.packSize}</span>
                                      <div className="flex items-center gap-2">
                                        <span className="text-gray-500 line-through">₹{v.mrp}</span>
                                        <span className="text-green-600 font-semibold">₹{v.sellingPrice}</span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </CardFooter>
                      )}

                      {/* ADD popover panel - Compact */}
                      {openAddFor === selectedMedicine.id && (
                        <div className="absolute inset-x-2 bottom-2 z-20 rounded-lg border bg-white shadow-lg p-1.5">
                          {/* Compact MOQ Quantity Selector */}
                          <div className="flex items-center justify-between bg-gray-50 rounded px-1.5 py-1 mb-1.5">
                            <span className="text-[10px] text-gray-600">MOQ: {selectedMedicine.moq}</span>
                            <div className="flex items-center gap-0.5">
                              <button
                                className="w-4 h-4 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                                onClick={() => handleSetsChange(selectedMedicine.id, -1)}
                              >
                                <Minus className="w-2 h-2" />
                              </button>
                              <div className="text-center min-w-[35px]">
                                <span className="font-bold text-xs">{getSetsForMedicine(selectedMedicine.id) * selectedMedicine.moq}</span>
                                <p className="text-[8px] text-gray-500">{getSetsForMedicine(selectedMedicine.id)}×{selectedMedicine.moq}</p>
                              </div>
                              <button
                                className="w-4 h-4 rounded bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center"
                                onClick={() => handleSetsChange(selectedMedicine.id, 1)}
                              >
                                <Plus className="w-2 h-2" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5 max-h-32 overflow-auto">
                            {/* Base pack option */}
                            <div className="flex items-center justify-between text-xs bg-blue-50 rounded px-2 py-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-blue-700">{selectedMedicine.packSize}</span>
                                <span className="text-green-700">₹{selectedMedicine.sellingPrice}</span>
                                <span className="text-gray-400 text-[10px]">=₹{(selectedMedicine.sellingPrice * getSetsForMedicine(selectedMedicine.id) * selectedMedicine.moq).toLocaleString()}</span>
                              </div>
                              <Button size="sm" className="h-5 px-2 text-[10px]" onClick={() => addItemToCart(selectedMedicine, null)}>
                                Add
                              </Button>
                            </div>
                            {/* Other variants */}
                            {Array.isArray(selectedMedicine.variants) && selectedMedicine.variants.map((v, i) => (
                              <div key={i} className="flex items-center justify-between text-xs bg-gray-50 rounded px-2 py-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-medium">{v.packSize}</span>
                                  <span className="text-green-700">₹{v.sellingPrice}</span>
                                  <span className="text-gray-400 text-[10px]">=₹{(v.sellingPrice * getSetsForMedicine(selectedMedicine.id) * selectedMedicine.moq).toLocaleString()}</span>
                                </div>
                                <Button size="sm" className="h-5 px-2 text-[10px]" onClick={() => addItemToCart(selectedMedicine, v)}>
                                  Add
                                </Button>
                              </div>
                            ))}
                          </div>
                          <button className="w-full mt-1 text-[9px] text-gray-500 hover:text-gray-700" onClick={() => setOpenAddFor(null)}>Close</button>
                        </div>
                      )}
                    </Card>
                  );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <RetailerChatbot />
    </div>
  );
};

export default ShopDashboard;
