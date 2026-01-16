import { useState, useEffect } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Package, Store, Loader2, RefreshCw, ChevronDown } from 'lucide-react';
import Navbar from '@/components/Navbar';
import * as rdsService from '@/Services/rdsService';
import { medicineService } from '@/Services/amplifyService';
import { toast } from 'sonner';

interface OrderItem {
  id: number;
  medicine_id: string;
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

const statusBgColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 border-yellow-300',
  CONFIRMED: 'bg-blue-100 border-blue-300',
  SHIPPED: 'bg-purple-100 border-purple-300',
  DELIVERED: 'bg-green-100 border-green-300',
  CANCELLED: 'bg-red-100 border-red-300',
};

const AgencyOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED'>('all');
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [agencyInfo, setAgencyInfo] = useState<{ id: string; name: string } | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Set<number>>(new Set());

  const toggleOrder = (orderId: number) => {
    setExpandedOrders(prev => {
      const next = new Set(prev);
      next.has(orderId) ? next.delete(orderId) : next.add(orderId);
      return next;
    });
  };

  // Fetch orders for the logged-in agency only - using agency NAME from profile
  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      // Get agency profile from localStorage (stored during login)
      const storedProfile = localStorage.getItem('agencyProfile');
      const agencyProfile = storedProfile ? JSON.parse(storedProfile) : null;
      
      if (agencyProfile && agencyProfile.agencyName) {
        // Fetch orders by agency NAME (matches what's stored in orders from medicines)
        const agencyOrders = await rdsService.getAgencyOrdersByName(agencyProfile.agencyName);
        console.log('Fetched orders:', agencyOrders);
        // Log order items to verify medicine_id is present
        agencyOrders.forEach((order: any) => {
          console.log(`Order #${order.id} items:`, order.items);
        });
        setOrders(agencyOrders as Order[]);
        
        setAgencyInfo({
          id: agencyProfile.id || '',
          name: agencyProfile.agencyName
        });
      } else {
        // Fallback: try to get from current user
        const user = await getCurrentUser();
        if (user) {
          setAgencyInfo({
            id: user.userId,
            name: user.username || 'Your Agency'
          });
          // If no profile, we can't filter properly - show message
          setError('Agency profile not found. Please log out and log in again.');
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch orders:', err);
      setError(err.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: Order['status'], orderItems: OrderItem[], currentStatus: Order['status']) => {
    setUpdatingOrderId(orderId);
    try {
      // Update order status first
      await rdsService.updateOrderStatus(orderId, newStatus);
      
      // Deduct stock when order is CONFIRMED for the first time (from PENDING)
      // Stock should only be deducted ONCE when order is first confirmed
      // Not on shipped/delivered to avoid double-deduction
      if (newStatus === 'CONFIRMED' && currentStatus === 'PENDING') {
        console.log('=== ORDER CONFIRMED - UPDATING STOCK ===');
        console.log('Order ID:', orderId);
        console.log('Order Items:', JSON.stringify(orderItems, null, 2));
        
        let stockUpdateSuccess = 0;
        let stockUpdateFailed = 0;
        
        for (const item of orderItems) {
          try {
            const medicineId = item.medicine_id;
            console.log(`Processing: ${item.medicine_name}, medicine_id: ${medicineId}`);
            
            if (!medicineId) {
              console.warn(`No medicine_id for item: ${item.medicine_name}`);
              stockUpdateFailed++;
              continue;
            }
            
            // Fetch current medicine to get current quantity
            const medicine = await medicineService.getMedicineById(medicineId);
            console.log('Fetched medicine:', medicine);
            
            if (!medicine) {
              console.warn(`Medicine not found for ID: ${medicineId}`);
              stockUpdateFailed++;
              continue;
            }
            
            const currentQuantity = medicine.quantity || 0;
            const orderedQuantity = item.quantity || 0;
            const newQuantity = Math.max(0, currentQuantity - orderedQuantity);
            
            console.log(`Stock calculation: ${currentQuantity} - ${orderedQuantity} = ${newQuantity}`);
            
            // Update medicine quantity - same method as EditMedicine uses
            const updateResult = await medicineService.updateMedicine(medicineId, { 
              quantity: newQuantity 
            });
            
            console.log(`✅ Stock updated for ${item.medicine_name}:`, updateResult);
            stockUpdateSuccess++;
            
          } catch (itemError: any) {
            console.error(`❌ Failed to update stock for ${item.medicine_name}:`, itemError);
            stockUpdateFailed++;
          }
        }
        
        console.log(`=== STOCK UPDATE COMPLETE: ${stockUpdateSuccess} success, ${stockUpdateFailed} failed ===`);
        
        if (stockUpdateSuccess > 0) {
          toast.success(`Order #${orderId} confirmed! Stock updated for ${stockUpdateSuccess} item(s)`);
        } else if (stockUpdateFailed > 0) {
          toast.error(`Order #${orderId} confirmed but stock update failed`);
        } else {
          toast.success(`Order #${orderId} confirmed`);
        }
      } else {
        toast.success(`Order #${orderId} status updated to ${newStatus}`);
      }
      
      // Refresh orders to show updated status
      await fetchOrders();
    } catch (err: any) {
      toast.error('Failed to update order status');
      console.error('Status update error:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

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

  // Calculate stats - revenue includes all orders except CANCELLED
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'PENDING').length,
    totalRevenue: orders.filter(o => o.status !== 'CANCELLED').reduce((sum, o) => sum + parseFloat(String(o.total_amount) || '0'), 0),
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar userType="agency" />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Orders Received</h1>
            <p className="text-muted-foreground">Manage orders for {agencyInfo?.name || 'your agency'}</p>
          </div>
          <Button variant="outline" onClick={() => fetchOrders()} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-primary">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total Orders</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-muted-foreground">Pending Orders</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">₹{stats.totalRevenue.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Total Revenue</div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
            <TabsTrigger value="PENDING">Pending ({orders.filter(o => o.status === 'PENDING').length})</TabsTrigger>
            <TabsTrigger value="CONFIRMED">Confirmed</TabsTrigger>
            <TabsTrigger value="SHIPPED">Shipped</TabsTrigger>
            <TabsTrigger value="DELIVERED">Delivered</TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading orders...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500">{error}</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-20 h-20 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">No orders found</h2>
            <p className="text-muted-foreground">Orders from shops will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-gray-200 rounded-xl overflow-hidden shadow-sm">
                {/* Order Header - Clickable with dropdown */}
                <div 
                  className="bg-gradient-to-r from-gray-600 to-gray-500 py-3 px-4 cursor-pointer"
                  onClick={() => toggleOrder(order.id)}
                >
                  <div className="flex items-center justify-between">
                    {/* Left: Shop Info */}
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        <Store className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-white">
                          {order.shop_name || order.buyer_name}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-white/80">
                          <Calendar className="w-3 h-3" />
                          {formatDate(order.order_date)} • Order #{order.id}
                        </div>
                      </div>
                    </div>
                    
                    {/* Right: Amount |   Status   | Chevron with dividers - Fixed widths */}
                    <div className="flex items-center">
                      {/* Total Amount - Fixed width */}
                      <div className="w-24 text-center">
                        <p className="text-lg font-bold text-white">
                          ₹{parseFloat(String(order.total_amount) || '0').toLocaleString()}
                        </p>
                      </div>
                      
                      {/* Divider */}
                      <div className="h-8 w-px bg-white/40"></div>
                      
                      {/* Status Update Dropdown - Fixed width */}
                      <div className="w-40 flex justify-center" onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleStatusChange(order.id, value as Order['status'], order.items, order.status)}
                          disabled={updatingOrderId === order.id || order.status === 'DELIVERED' || order.status === 'CANCELLED'}
                        >
                          <SelectTrigger className={`w-[140px] h-8 text-xs border ${statusBgColors[order.status]}`}>
                            {updatingOrderId === order.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <SelectValue />
                            )}
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">Pending</SelectItem>
                            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                            <SelectItem value="SHIPPED">Shipped</SelectItem>
                            <SelectItem value="DELIVERED">Delivered</SelectItem>
                            <SelectItem value="CANCELLED">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Divider */}
                      <div className="h-8 w-px bg-white/40"></div>
                      
                      {/* Chevron - Fixed width */}
                      <div className="w-10 flex justify-center">
                        <ChevronDown className={`w-5 h-5 text-white transition-transform ${expandedOrders.has(order.id) ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items - Collapsible */}
                {expandedOrders.has(order.id) && (
                  <div className="p-3">
                    <Card className="overflow-hidden">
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

export default AgencyOrders;
