import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, Store, Plus, Minus, Package } from 'lucide-react';

interface Variant {
  packSize: string;
  mrp: number;
  sellingPrice: number;
}

interface Seller {
  agencyId: string;
  agencyName: string;
  sellingPrice: number;
  mrp: number;
  quantity: number;
  moq: number;
  medicineId: string;
  variants?: Variant[];
}

interface GroupedMedicine {
  medicineName: string;
  brandName: string;
  imageUrl: string;
  sellers: Seller[];
  lowestPrice: number;
  highestPrice: number;
}

interface MedicineWithSellersProps {
  medicine: GroupedMedicine;
  onAddToCart: (seller: Seller, variant: Variant | null, sets: number) => void;
}

export default function MedicineWithSellers({ medicine, onAddToCart }: MedicineWithSellersProps) {
  const [expanded, setExpanded] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [sets, setSets] = useState(1);

  const handleSelectSeller = (seller: Seller) => {
    setSelectedSeller(seller);
    setSelectedVariant(null);
    setSets(1);
  };

  const handleAddToCart = () => {
    if (selectedSeller) {
      onAddToCart(selectedSeller, selectedVariant, sets);
      setSelectedSeller(null);
      setSelectedVariant(null);
      setSets(1);
    }
  };

  const currentPrice = selectedVariant 
    ? selectedVariant.sellingPrice 
    : selectedSeller?.sellingPrice || medicine.lowestPrice;

  const currentMoq = selectedSeller?.moq || 24;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex gap-4">
          {/* Medicine Image */}
          <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
            {medicine.imageUrl ? (
              <img src={medicine.imageUrl} alt={medicine.medicineName} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-8 h-8 text-gray-400" />
            )}
          </div>
          
          {/* Medicine Info */}
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold line-clamp-2">
              {medicine.medicineName}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{medicine.brandName}</p>
            
            {/* Price Range */}
            <div className="mt-2">
              {medicine.sellers.length > 1 ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-green-600">
                    ₹{medicine.lowestPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">-</span>
                  <span className="text-sm text-muted-foreground">
                    ₹{medicine.highestPrice.toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className="text-lg font-bold text-green-600">
                  ₹{medicine.lowestPrice.toFixed(2)}
                </span>
              )}
            </div>
            
            {/* Sellers Count Badge */}
            <Badge variant="secondary" className="mt-2">
              <Store className="w-3 h-3 mr-1" />
              {medicine.sellers.length} {medicine.sellers.length === 1 ? 'seller' : 'sellers'}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Toggle Sellers Button */}
        <Button
          variant="ghost"
          className="w-full justify-between mt-2"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="text-sm">
            {expanded ? 'Hide sellers' : 'View all sellers'}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </Button>

        {/* Sellers List */}
        {expanded && (
          <div className="mt-4 space-y-3">
            {medicine.sellers.map((seller, index) => (
              <div
                key={`${seller.agencyId}-${seller.medicineId}`}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedSeller?.agencyId === seller.agencyId && selectedSeller?.medicineId === seller.medicineId
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleSelectSeller(seller)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-sm">{seller.agencyName}</p>
                    <p className="text-xs text-muted-foreground">MOQ: {seller.moq} units</p>
                    {seller.quantity < 50 && (
                      <p className="text-xs text-orange-500">Only {seller.quantity} left</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">₹{seller.sellingPrice.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground line-through">₹{seller.mrp.toFixed(2)}</p>
                    <Badge variant="outline" className="text-xs mt-1">
                      {Math.round((1 - seller.sellingPrice / seller.mrp) * 100)}% off
                    </Badge>
                  </div>
                </div>

                {/* Variants for selected seller */}
                {selectedSeller?.agencyId === seller.agencyId && 
                 selectedSeller?.medicineId === seller.medicineId && 
                 seller.variants && seller.variants.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs font-medium mb-2">Available Variants:</p>
                    <div className="flex flex-wrap gap-2">
                      {seller.variants.map((variant, vIndex) => (
                        <Button
                          key={vIndex}
                          size="sm"
                          variant={selectedVariant?.packSize === variant.packSize ? "default" : "outline"}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVariant(variant);
                          }}
                        >
                          {variant.packSize} - ₹{variant.sellingPrice}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Add to Cart Section */}
            {selectedSeller && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">Quantity (Sets of {currentMoq}):</span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSets(Math.max(1, sets - 1))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{sets}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSets(sets + 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm">Total: {sets * currentMoq} units</span>
                  <span className="font-bold text-lg">₹{(currentPrice * sets * currentMoq).toFixed(2)}</span>
                </div>
                <Button className="w-full" onClick={handleAddToCart}>
                  Add to Cart
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Quick Add for single seller */}
        {!expanded && medicine.sellers.length === 1 && (
          <Button
            className="w-full mt-2"
            onClick={() => {
              setSelectedSeller(medicine.sellers[0]);
              setExpanded(true);
            }}
          >
            Add to Cart
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// Helper function to group medicines by name + brand
export function groupMedicinesBySellers(medicines: any[], agencies: any[], imageUrls: Record<string, string>): GroupedMedicine[] {
  const grouped: Record<string, GroupedMedicine> = {};

  medicines.forEach((med) => {
    // Create a unique key based on medicine name and brand
    const key = `${med.medicineName.toLowerCase().trim()}-${med.brandName.toLowerCase().trim()}`;
    
    const agencyName = med.agency?.agencyName || 
                       agencies.find((a: any) => a.id === med.agencyId)?.agencyName || 
                       'Unknown Agency';

    const seller: Seller = {
      agencyId: med.agencyId,
      agencyName,
      sellingPrice: med.sellingPrice,
      mrp: med.mrp,
      quantity: med.quantity,
      moq: med.moq || 24,
      medicineId: med.id,
      variants: med.variants,
    };

    if (!grouped[key]) {
      grouped[key] = {
        medicineName: med.medicineName,
        brandName: med.brandName,
        imageUrl: med.imageUrl ? (imageUrls[med.imageUrl] || med.imageUrl) : '',
        sellers: [seller],
        lowestPrice: med.sellingPrice,
        highestPrice: med.sellingPrice,
      };
    } else {
      grouped[key].sellers.push(seller);
      grouped[key].lowestPrice = Math.min(grouped[key].lowestPrice, med.sellingPrice);
      grouped[key].highestPrice = Math.max(grouped[key].highestPrice, med.sellingPrice);
      // Use the first available image
      if (!grouped[key].imageUrl && med.imageUrl) {
        grouped[key].imageUrl = imageUrls[med.imageUrl] || med.imageUrl;
      }
    }
  });

  // Sort sellers within each group by price (lowest first)
  Object.values(grouped).forEach(group => {
    group.sellers.sort((a, b) => a.sellingPrice - b.sellingPrice);
  });

  return Object.values(grouped);
}
