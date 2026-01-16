import React, { createContext, useContext, useState, ReactNode, useMemo, useEffect, useCallback } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import * as rdsService from '@/Services/rdsService';
import { toast } from 'sonner';

export interface CartItem {
  id: string;
  medicineId: string;
  medicineName: string;
  brandName: string;
  image: string;
  variant?: string;
  price: number;
  quantity: number;
  agencyId: string;
  agencyName: string;
  dbId?: number; // database ID from MySQL
}

export interface AgencyGroup {
  agencyId: string;
  agencyName: string;
  items: CartItem[];
  subtotal: number;
}

interface ShopInfo {
  id: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone?: string;
  address?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  itemsByAgency: AgencyGroup[];
  isLoading: boolean;
  shopInfo: ShopInfo | null;
  placeOrders: () => Promise<boolean>;
  syncCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [shopInfo, setShopInfo] = useState<ShopInfo | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Get current user and shop info from localStorage (set during login)
  const initializeShop = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      if (user) {
        // Get shop profile from localStorage (stored during login)
        const storedProfile = localStorage.getItem('shopProfile');
        const shopProfile = storedProfile ? JSON.parse(storedProfile) : null;
        
        setShopInfo({
          id: user.userId,
          shopName: shopProfile?.shopName || 'My Shop',
          ownerName: shopProfile?.ownerName || user.username,
          email: shopProfile?.email || user.signInDetails?.loginId || user.username,
          phone: shopProfile?.phone,
          address: shopProfile?.address,
        });
        return user.userId;
      }
    } catch (error) {
      console.log('User not authenticated');
    }
    return null;
  }, []);

  // Sync cart from RDS on mount
  const syncCart = useCallback(async () => {
    const shopId = await initializeShop();
    if (!shopId) return;

    setIsLoading(true);
    try {
      const cart = await rdsService.getCart(shopId);
      if (cart && cart.items) {
        const mappedItems: CartItem[] = cart.items.map((item) => ({
          id: item.id?.toString() || Date.now().toString(),
          dbId: item.id,
          medicineId: item.medicine_id,
          medicineName: item.medicine_name,
          brandName: item.brand_name,
          image: item.image_url || '',
          variant: item.variant || undefined,
          price: item.price,
          quantity: item.quantity,
          agencyId: item.agency_id,
          agencyName: item.agency_name,
        }));
        setCartItems(mappedItems);
      }
    } catch (error) {
      console.error('Failed to sync cart:', error);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  }, [initializeShop]);

  // Initialize cart on mount
  useEffect(() => {
    if (!isInitialized) {
      syncCart();
    }
  }, [isInitialized, syncCart]);

  const addToCart = async (item: Omit<CartItem, 'id'>) => {
    const existingItem = cartItems.find(
      (ci) => ci.medicineId === item.medicineId && ci.variant === item.variant
    );

    if (existingItem) {
      updateQuantity(existingItem.id, existingItem.quantity + item.quantity);
    } else {
      const newItem = { ...item, id: Date.now().toString() };
      setCartItems((prev) => [...prev, newItem]);

      // Sync to RDS
      if (shopInfo?.id) {
        try {
          const rdsItem: rdsService.CartItem = {
            medicine_id: item.medicineId,
            medicine_name: item.medicineName,
            brand_name: item.brandName,
            variant: item.variant || null,
            quantity: item.quantity,
            price: item.price,
            agency_id: item.agencyId,
            agency_name: item.agencyName,
            image_url: item.image || null,
          };
          const updatedCart = await rdsService.addToCart(shopInfo.id, rdsItem);
          // Update with real DB IDs
          if (updatedCart?.items) {
            const mappedItems: CartItem[] = updatedCart.items.map((i) => ({
              id: i.id?.toString() || Date.now().toString(),
              dbId: i.id,
              medicineId: i.medicine_id,
              medicineName: i.medicine_name,
              brandName: i.brand_name,
              image: i.image_url || '',
              variant: i.variant || undefined,
              price: i.price,
              quantity: i.quantity,
              agencyId: i.agency_id,
              agencyName: i.agency_name,
            }));
            setCartItems(mappedItems);
          }
        } catch (error) {
          console.error('Failed to sync add to cart:', error);
        }
      }
    }
  };

  const removeFromCart = async (id: string) => {
    const item = cartItems.find((i) => i.id === id);
    setCartItems((prev) => prev.filter((i) => i.id !== id));

    // Sync to RDS
    if (shopInfo?.id && item?.dbId) {
      try {
        await rdsService.removeFromCart(shopInfo.id, item.dbId);
      } catch (error) {
        console.error('Failed to sync remove from cart:', error);
      }
    }
  };

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    const item = cartItems.find((i) => i.id === id);
    setCartItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity } : i))
    );

    // Sync to RDS
    if (shopInfo?.id && item?.dbId) {
      try {
        await rdsService.updateCartItem(shopInfo.id, item.dbId, quantity);
      } catch (error) {
        console.error('Failed to sync update quantity:', error);
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);

    // Sync to RDS
    if (shopInfo?.id) {
      try {
        await rdsService.clearCart(shopInfo.id);
      } catch (error) {
        console.error('Failed to sync clear cart:', error);
      }
    }
  };

  // Place orders - creates separate orders per agency in RDS
  const placeOrders = async (): Promise<boolean> => {
    if (!shopInfo?.id || cartItems.length === 0) {
      toast.error('Cannot place order');
      return false;
    }

    setIsLoading(true);
    try {
      console.log('Placing orders for shop_id:', shopInfo.id);
      console.log('Shop info:', shopInfo);
      const orders = await rdsService.createOrdersFromCart(
        shopInfo.id,
        shopInfo.shopName || 'Shop',
        shopInfo.ownerName || 'Customer',
        shopInfo.phone || null,
        shopInfo.address || null
      );

      console.log('Orders created:', orders);
      
      // Show success message for each order
      orders.forEach((order) => {
        toast.success(`Order #${order.id} placed with ${order.agency_name}`, {
          description: `Total: ₹${order.total_amount.toLocaleString()}`,
        });
      });

      setCartItems([]);
      return true;
    } catch (error: any) {
      console.error('Failed to place orders:', error);
      toast.error('Failed to place orders', {
        description: error.message,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Group items by agency
  const itemsByAgency = useMemo(() => {
    const groups: Record<string, AgencyGroup> = {};
    
    cartItems.forEach((item) => {
      if (!groups[item.agencyId]) {
        groups[item.agencyId] = {
          agencyId: item.agencyId,
          agencyName: item.agencyName,
          items: [],
          subtotal: 0,
        };
      }
      groups[item.agencyId].items.push(item);
      groups[item.agencyId].subtotal += item.price * item.quantity;
    });
    
    return Object.values(groups);
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        itemsByAgency,
        isLoading,
        shopInfo,
        placeOrders,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
