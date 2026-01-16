import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Calendar, Package, Building2, User, ShoppingBag, Loader2, RefreshCw, ChevronDown } from 'lucide-react';
import * as rdsService from '@/Services/rdsService';

interface OrderItem {
  id: number;
  medicine_name: string;
  brand_name: string;
  variant: string | null;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  shop_id: string;
  shop_name: string;
  agency_id: string;
  agency_name: string;
  buyer_name: string;
  buyer_phone: string | null;
  buyer_address: string | null;
  total_amount: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  order_date: string;
  items: OrderItem[];
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

interface OrderBatch {
  batchId: string;
  batchDate: string;
  orders: Order[];
  totalAmount: number;
}

const ShopOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedBatches, setExpandedBatches] = useState<Set<string>>(new Set());

  const toggleBatch = (batchId: string) => {
    setExpandedBatches(prev => {
      const next = new Set(prev);
      next.has(batchId) ? next.delete(batchId) : next.add(batchId);
      return next;
    });
  };

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await getCurrentUser();
      if (user) {
        console.log('Fetching orders for shop_id:', user.userId);
        const shopOrders = await rdsService.getShopOrders(user.userId);
        console.log('Fetched orders:', shopOrders);
        setOrders(shopOrders as Order[]);
      }
    } catch (err: any) {
      console.error('Failed to fetch orders:', err);
      setError(err.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    
    // Auto-refresh every 10 seconds to see status updates from agency
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Unknown Date';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const formatBatchDate = (dateStr: string) => {
    if (!dateStr) return 'Unknown Date';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  // Group orders into batches based on order_date (orders placed within 1 minute of each other)
  const groupOrdersIntoBatches = (orders: Order[]): OrderBatch[] => {
    if (orders.length === 0) return [];

    // Sort orders by date (newest first)
    const sortedOrders = [...orders].sort((a, b) => 
      new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    );

    const batches: OrderBatch[] = [];
    let currentBatch: Order[] = [];
    let batchStartTime: number | null = null;

    sortedOrders.forEach((order) => {
      const orderTime = new Date(order.order_date).getTime();
      
      if (batchStartTime === null || Math.abs(orderTime - batchStartTime) <= 60000) {
        // Within 1 minute of batch start - add to current batch
        currentBatch.push(order);
        if (batchStartTime === null) batchStartTime = orderTime;
      } else {
        // New batch
        if (currentBatch.length > 0) {
          batches.push({
            batchId: `batch-${batches.length + 1}`,
            batchDate: currentBatch[0].order_date,
            orders: currentBatch,
            totalAmount: currentBatch.reduce((sum, o) => sum + parseFloat(String(o.total_amount) || '0'), 0),
          });
        }
        currentBatch = [order];
        batchStartTime = orderTime;
      }
    });

    // Don't forget the last batch
    if (currentBatch.length > 0) {
      batches.push({
        batchId: `batch-${batches.length + 1}`,
        batchDate: currentBatch[0].order_date,
        orders: currentBatch,
        totalAmount: currentBatch.reduce((sum, o) => sum + parseFloat(String(o.total_amount) || '0'), 0),
      });
    }

    return batches;
  };

  const orderBatches = groupOrdersIntoBatches(orders);

  return (
    <div className="min-h-screen bg-background">
      <Navbar userType="shop" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Order History</h1>
            <p className="text-muted-foreground">Track all your orders • Auto-refreshes every 10 seconds</p>
          </div>
          <Button variant="outline" onClick={fetchOrders} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {isLoading && orders.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading orders...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">No orders yet</h2>
            <p className="text-muted-foreground">Your order history will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orderBatches.map((batch, batchIndex) => (
              <div key={batch.batchId} className="bg-gray-200 rounded-xl overflow-hidden shadow-sm">
                {/* Batch Header - Similar to Cart UI */}
                <div 
                  className="bg-gradient-to-r from-gray-600 to-gray-500 py-3 px-4 cursor-pointer"
                  onClick={() => toggleBatch(batch.batchId)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">Batch #{batchIndex + 1}</p>
                        <div className="flex items-center gap-1 text-xs text-white/80">
                          <Calendar className="w-3 h-3" />
                          {formatBatchDate(batch.batchDate)} • {batch.orders.length} order{batch.orders.length > 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-lg font-bold text-white">₹{batch.totalAmount.toLocaleString()}</p>
                      <ChevronDown className={`w-5 h-5 text-white transition-transform ${expandedBatches.has(batch.batchId) ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                </div>

                {/* Orders in this batch - Collapsible */}
                {expandedBatches.has(batch.batchId) && (
                  <div className="p-3 space-y-3">
                    {batch.orders.map((order) => (
                      <Card key={order.id} className="overflow-hidden">
                        <CardHeader className="bg-muted/50 py-2 px-3">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div>
                              <p className="text-base font-bold text-foreground">
                                {order.agency_name}
                              </p>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Order #{order.id}</span>
                                <Badge className={`${statusColors[order.status]} text-xs`}>
                                  {order.status}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-lg font-bold text-primary">
                              ₹{parseFloat(String(order.total_amount) || '0').toLocaleString()}
                            </p>
                          </div>
                        </CardHeader>
                        <CardContent className="p-2">
                          <div className="space-y-1">
                            {order.items?.map((item, index) => (
                              <div key={item.id}>
                                <div className="flex items-center justify-between py-1">
                                  <div>
                                    <p className="font-medium text-foreground text-sm">
                                      {item.medicine_name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {item.brand_name}
                                      {item.variant && ` • ${item.variant}`}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium text-sm">
                                      ₹{(item.price * item.quantity).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      ₹{item.price} × {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                {index < order.items.length - 1 && <Separator className="my-1" />}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopOrders;
