import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShoppingCart, Package } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

interface Variant {
  name: string;
  price: number;
  stock: number;
}

interface ProductCardProps {
  id: string;
  name: string;
  brandName: string;
  image: string;
  mrp: number;
  sellingPrice: number;
  agencyId: string;
  agencyName: string;
  variants?: Variant[];
}

const ProductCard = ({
  id,
  name,
  brandName,
  image,
  mrp,
  sellingPrice,
  agencyId,
  agencyName,
  variants = [],
}: ProductCardProps) => {
  const { addToCart } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<string>(
    variants.length > 0 ? variants[0].name : ''
  );

  const getCurrentPrice = () => {
    if (variants.length === 0) return sellingPrice;
    const variant = variants.find((v) => v.name === selectedVariant);
    return variant ? variant.price : sellingPrice;
  };

  const getCurrentMRP = () => {
    if (variants.length === 0) return mrp;
    const currentPrice = getCurrentPrice();
    return Math.round(currentPrice * 1.25);
  };

  const handleAddToCart = () => {
    addToCart({
      medicineId: id,
      medicineName: name,
      brandName,
      image,
      variant: variants.length > 0 ? selectedVariant : undefined,
      price: getCurrentPrice(),
      quantity: 1,
      agencyId,
      agencyName,
    });
    toast.success('Added to cart', {
      description: `${name} ${selectedVariant ? `(${selectedVariant})` : ''} added successfully`,
    });
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-border">
      <CardContent className="p-0">
        <div className="relative bg-muted/50 aspect-square flex items-center justify-center">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Package className="w-20 h-20 text-muted-foreground" />
          )}
          <div className="absolute top-2 right-2 bg-accent text-accent-foreground text-xs font-semibold px-2 py-1 rounded">
            {Math.round(((getCurrentMRP() - getCurrentPrice()) / getCurrentMRP()) * 100)}% OFF
          </div>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-foreground line-clamp-1">{name}</h3>
            <p className="text-sm text-muted-foreground">{brandName}</p>
            <p className="text-xs text-muted-foreground mt-1">by {agencyName}</p>
          </div>

          {variants.length > 0 && (
            <Select value={selectedVariant} onValueChange={setSelectedVariant}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {variants.map((variant) => (
                  <SelectItem key={variant.name} value={variant.name}>
                    {variant.name} - ₹{variant.price}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-primary">₹{getCurrentPrice()}</span>
            <span className="text-sm text-muted-foreground line-through">₹{getCurrentMRP()}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button onClick={handleAddToCart} className="w-full" size="sm">
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
