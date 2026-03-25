import React, { createContext, useContext, useState, ReactNode, useMemo, useEffect, useCallback } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import * as rdsService from '@/Services/rdsService';
import * as razorpayService from '@/Services/razorpayService';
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

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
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

        const shopData = {
          id: user.userId,
          shopName: shopProfile?.shopName || localStorage.getItem('shopName') || 'My Shop',
          ownerName: shopProfile?.ownerName || localStorage.getItem('ownerName') || user.username || 'Customer',
          email: shopProfile?.email || localStorage.getItem('shopEmail') || user.signInDetails?.loginId || user.username || '',
          phone: shopProfile?.phone || localStorage.getItem('shopPhone') || '',
          address: shopProfile?.address || localStorage.getItem('shopAddress') || '',
        };

        console.log('Shop info initialized:', shopData);
        setShopInfo(shopData);
        return user.userId;
      }
    } catch (error) {
      console.error('User not authenticated:', error);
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
          price: Number(item.price),
          quantity: Number(item.quantity),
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

  const loadRazorpayScript = () => new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  // Place orders - creates separate orders per agency in RDS
  const placeOrders = async (): Promise<boolean> => {
    console.log('placeOrders called with shopInfo:', shopInfo, 'cartItems count:', cartItems.length);
    
    if (!shopInfo?.id) {
      console.error('Missing shopInfo:', shopInfo);
      toast.error('Cannot place order - shop not identified');
      return false;
    }

    if (cartItems.length === 0) {
      toast.error('Cannot place order - cart is empty');
      return false;
    }

    setIsLoading(true);
    try {
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      console.log('🔧 DEBUG - Razorpay Key:', razorpayKey);
      console.log('🔧 DEBUG - shopInfo:', shopInfo);
      console.log('🔧 DEBUG - cartItems count:', cartItems.length);
      
      if (!razorpayKey) {
        toast.error('Missing Razorpay key - check .env.local');
        setIsLoading(false);
        return false;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load Razorpay checkout');
        setIsLoading(false);
        return false;
      }

      const order = await razorpayService.createRazorpayOrder(shopInfo.id);

      return await new Promise<boolean>((resolve) => {
        const options = {
          key: razorpayKey,
          amount: order.amount,
          currency: order.currency,
          name: 'PharmaConnect',
          description: 'Order payment',
          order_id: order.id,
          prefill: {
            name: shopInfo.ownerName || 'Customer',
            email: shopInfo.email || '',
            contact: shopInfo.phone || ''
          },
          notes: {
            shop_id: shopInfo.id
          },
          handler: async (response: RazorpayHandlerResponse) => {
            try {
              const verification = await razorpayService.verifyRazorpayPayment(response);
              if (!verification.success) {
                toast.error('Payment verification failed');
                setIsLoading(false);
                return resolve(false);
              }

              const orders = await rdsService.createOrdersFromCart(
                shopInfo.id,
                shopInfo.shopName || 'Shop',
                shopInfo.ownerName || 'Customer',
                shopInfo.phone || null,
                shopInfo.address || null
              );

              orders.forEach((orderItem) => {
                toast.success(`Order #${orderItem.id} placed with ${orderItem.agency_name}`, {
                  description: `Total: ₹${orderItem.total_amount.toLocaleString()}`,
                });
              });

              setCartItems([]);
              setIsLoading(false);
              return resolve(true);
            } catch (error: any) {
              console.error('Failed to complete order after payment:', error);
              toast.error('Payment succeeded, but order creation failed', {
                description: error.message,
              });
              setIsLoading(false);
              return resolve(false);
            }
          },
          modal: {
            ondismiss: () => {
              toast.error('Payment cancelled');
              setIsLoading(false);
              resolve(false);
            }
          },
          theme: {
            color: '#0f766e'
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
      });
    } catch (error: any) {
      console.error('Failed to place orders:', error);
      toast.error('Failed to place orders', {
        description: error.message,
      });
      setIsLoading(false);
      return false;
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
