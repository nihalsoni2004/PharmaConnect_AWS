import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import { medicineService } from '@/Services/amplifyService';
import { useToast } from '@/hooks/use-toast';
import { getPublicUrl } from '@/Services/storage';

interface Agency {
  id: string;
  agencyName: string;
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

const BrowseMedicines = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Resolve S3 image URLs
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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [medicinesData, agenciesData] = await Promise.all([
          medicineService.getAllMedicines(),
          medicineService.getAllAgencies()
        ]);
        setMedicines(medicinesData || []);
        setAgencies(agenciesData || []);
      } catch (error: any) {
        console.error('Error fetching medicines:', error);
        toast({ variant: 'destructive', title: 'Error', description: error.message || 'Failed to load medicines' });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  // Helper to get agency name
  const getAgencyName = (med: Medicine) => {
    return med.agency?.agencyName || agencies.find(a => a.id === med.agencyId)?.agencyName || 'Unknown Agency';
  };

  // Transform variants to the format expected by ProductCard
  const transformVariants = (variants?: Variant[]) => {
    if (!variants || variants.length === 0) return [];
    return variants.map(v => ({
      name: v.packSize,
      price: v.sellingPrice,
      stock: 100 // Default stock value
    }));
  };

  const filteredMedicines = medicines
    .filter(
      (med) =>
        med.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.brandName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getAgencyName(med).toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'name') return a.medicineName.localeCompare(b.medicineName);
      if (sortBy === 'price-low') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'price-high') return b.sellingPrice - a.sellingPrice;
      return 0;
    });

  return (
    <div className="min-h-screen bg-background">
      <Navbar userType="shop" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Browse Medicines</h1>
          <p className="text-muted-foreground">Find and order medicines from verified agencies</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="Search by medicine name, brand, or agency..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Sort by Name</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredMedicines.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No medicines found</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              Showing {filteredMedicines.length} {filteredMedicines.length === 1 ? 'medicine' : 'medicines'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMedicines.map((medicine) => (
                <ProductCard
                  key={medicine.id}
                  id={medicine.id}
                  name={medicine.medicineName}
                  brandName={medicine.brandName}
                  image={medicine.imageUrl ? (imageUrls[medicine.imageUrl] || '') : ''}
                  mrp={medicine.mrp}
                  sellingPrice={medicine.sellingPrice}
                  agencyId={medicine.agencyId}
                  agencyName={getAgencyName(medicine)}
                  variants={transformVariants(medicine.variants)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BrowseMedicines;
