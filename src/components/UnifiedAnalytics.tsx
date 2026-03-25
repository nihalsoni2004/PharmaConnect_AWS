import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from "recharts";
import { 
  Package, TrendingUp, ShoppingCart, AlertCircle, Award, TrendingDown, Users
} from "lucide-react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];

interface UnifiedAnalyticsProps {
  type: 'agency' | 'shop';
  orders: any[];
  medicines?: any[];
  loading: boolean;
}

export const UnifiedAnalytics = ({ type, orders, medicines = [], loading }: UnifiedAnalyticsProps) => {
  console.log(`${type.toUpperCase()} Analytics Component - Received:`, {
    type,
    ordersCount: orders.length,
    medicinesCount: medicines.length,
    loading,
    sampleOrder: orders[0]
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (type === 'agency') {
    // AGENCY ANALYTICS
    
    // 1. Order Status Distribution
    const statusCounts = orders.reduce((acc, order) => {
      const status = (order.status || 'PENDING').toUpperCase();
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const orderStatusData = Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count
    }));

    // 2. Hot Selling Items (from order items)
    const itemSales: Record<string, { name: string; quantity: number }> = {};
    orders.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item: any) => {
          const id = item.medicine_id || item.id;
          if (!itemSales[id]) {
            itemSales[id] = {
              name: item.medicine_name || item.name || 'Unknown',
              quantity: 0
            };
          }
          itemSales[id].quantity += item.quantity || 0;
        });
      }
    });

    const hotSellingItems = Object.values(itemSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    const lowSellingItems = Object.values(itemSales)
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 10);

    // 3. Stock Distribution (from medicines)
    const stockStats = medicines.reduce((acc, med) => {
      const qty = med.quantity || 0;
      const moq = med.moq || 24;
      
      if (qty === 0 || qty < moq) {
        acc.outOfStock++;
      } else if (qty < moq * 2) {
        acc.lowStock++;
      } else {
        acc.inStock++;
      }
      return acc;
    }, { inStock: 0, lowStock: 0, outOfStock: 0 });

    const stockDistributionData = [
      { name: 'In Stock', value: stockStats.inStock, fill: '#10b981' },
      { name: 'Low Stock', value: stockStats.lowStock, fill: '#f59e0b' },
      { name: 'Out of Stock', value: stockStats.outOfStock, fill: '#ef4444' }
    ].filter(item => item.value > 0);

    // 4. Monthly Order Trends (number of orders) and Monthly Revenue
    const monthlyData: Record<string, { orders: number; revenue: number }> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlyData[monthKey] = { orders: 0, revenue: 0 };
    }

    orders.forEach(order => {
      const orderDate = new Date(order.created_at || order.order_date);
      const monthKey = orderDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (monthlyData.hasOwnProperty(monthKey)) {
        monthlyData[monthKey].orders++;
        monthlyData[monthKey].revenue += Number(order.total_amount) || 0;
      }
    });

    const monthlyTrendsData = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      orders: data.orders,
      revenue: data.revenue
    }));

    return (
      <div className="space-y-6">
        {/* Order Status Distribution */}
        <Card className="shadow-lg border-2 border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              Order Status Distribution
            </CardTitle>
            <CardDescription>Current status of all orders</CardDescription>
          </CardHeader>
          <CardContent>
            {orderStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <p>No order data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hot Selling and Low Selling Items */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg border-2 border-green-100 bg-gradient-to-br from-green-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-green-600" />
                Hot Selling Items
              </CardTitle>
              <CardDescription>Top 10 most sold medicines</CardDescription>
            </CardHeader>
            <CardContent>
              {hotSellingItems.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={hotSellingItems} layout="vertical">
                    <defs>
                      <linearGradient id="hotGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    <Legend />
                    <Bar dataKey="quantity" fill="url(#hotGradient)" name="Units Sold" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  <p>No sales data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-red-100 bg-gradient-to-br from-red-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-600" />
                Low Selling Items
              </CardTitle>
              <CardDescription>Bottom 10 least sold medicines</CardDescription>
            </CardHeader>
            <CardContent>
              {lowSellingItems.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={lowSellingItems} layout="vertical">
                    <defs>
                      <linearGradient id="lowGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#dc2626" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    <Legend />
                    <Bar dataKey="quantity" fill="url(#lowGradient)" name="Units Sold" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  <p>No sales data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Monthly Revenue and Monthly Order Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Total Revenue Monthly
              </CardTitle>
              <CardDescription>Revenue generated over last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              {monthlyTrendsData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyTrendsData}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" style={{ fontSize: '12px' }} />
                    <YAxis style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: any) => `₹${value.toLocaleString()}`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#revenueGradient)" 
                      name="Revenue"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No revenue data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-purple-100 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-purple-600" />
                Monthly Order Trends
              </CardTitle>
              <CardDescription>Number of orders per month</CardDescription>
            </CardHeader>
            <CardContent>
              {monthlyTrendsData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyTrendsData}>
                    <defs>
                      <linearGradient id="orderLineGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={1}/>
                        <stop offset="95%" stopColor="#a78bfa" stopOpacity={1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" style={{ fontSize: '12px' }} />
                    <YAxis style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="orders" 
                      stroke="#8b5cf6" 
                      strokeWidth={3} 
                      dot={{ r: 6, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} 
                      name="Orders"
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No order trend data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stock Distribution */}
        <Card className="shadow-lg border-2 border-orange-100 bg-gradient-to-br from-orange-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-orange-600" />
              Stock Distribution
            </CardTitle>
            <CardDescription>Inventory status breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {stockDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stockDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {stockDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <p>No inventory data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  } else {
    // SHOP ANALYTICS
    
    // 1. Order Distribution (status)
    const statusCounts = orders.reduce((acc, order) => {
      const status = (order.status || 'PENDING').toUpperCase();
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const orderDistributionData = Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count
    }));

    // 2. Most Purchased Items
    const itemPurchases: Record<string, { name: string; quantity: number }> = {};
    orders.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item: any) => {
          const id = item.medicine_id || item.id;
          if (!itemPurchases[id]) {
            itemPurchases[id] = {
              name: item.medicine_name || item.name || 'Unknown',
              quantity: 0
            };
          }
          itemPurchases[id].quantity += item.quantity || 0;
        });
      }
    });

    const mostPurchasedItems = Object.values(itemPurchases)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    // 3. Total Spending by Monthly
    const monthlySpending: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlySpending[monthKey] = 0;
    }

    console.log('Shop Analytics - Calculating monthly spending for', orders.length, 'orders');
    orders.forEach((order, index) => {
      const orderDate = new Date(order.created_at || order.order_date);
      const monthKey = orderDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      const amount = Number(order.total_amount) || 0;
      
      if (index < 3) {
        console.log('Shop Analytics - Order', index + 1, ':', {
          date: order.created_at || order.order_date,
          monthKey,
          total_amount: order.total_amount,
          parsed_amount: amount
        });
      }
      
      if (monthlySpending.hasOwnProperty(monthKey)) {
        monthlySpending[monthKey] += amount;
      }
    });
    
    console.log('Shop Analytics - Monthly spending calculated:', monthlySpending);

    const monthlySpendingData = Object.entries(monthlySpending).map(([month, spending]) => ({
      month,
      spending
    }));

    // 4. Monthly Orders Placed
    const monthlyOrders: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlyOrders[monthKey] = 0;
    }

    orders.forEach(order => {
      const orderDate = new Date(order.created_at || order.order_date);
      const monthKey = orderDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (monthlyOrders.hasOwnProperty(monthKey)) {
        monthlyOrders[monthKey]++;
      }
    });

    const monthlyOrdersData = Object.entries(monthlyOrders).map(([month, count]) => ({
      month,
      orders: count
    }));

    // 5. Most Interacted Sellers (from orders)
    const sellerInteractions: Record<string, number> = {};
    orders.forEach(order => {
      const agencyName = order.agency_name || order.agencyName || 'Unknown Agency';
      sellerInteractions[agencyName] = (sellerInteractions[agencyName] || 0) + 1;
    });

    const mostInteractedSellers = Object.entries(sellerInteractions)
      .map(([name, count]) => ({ name, orders: count }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 10);

    return (
      <div className="space-y-6">
        {/* Order Distribution */}
        <Card className="shadow-lg border-2 border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              Order Distribution
            </CardTitle>
            <CardDescription>Status breakdown of your orders</CardDescription>
          </CardHeader>
          <CardContent>
            {orderDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={orderDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    dataKey="value"
                  >
                    {orderDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <p>No order data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Most Purchased Items and Most Interacted Sellers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg border-2 border-green-100 bg-gradient-to-br from-green-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-green-600" />
                Most Purchased Items
              </CardTitle>
              <CardDescription>Your top 10 frequently ordered medicines</CardDescription>
            </CardHeader>
            <CardContent>
              {mostPurchasedItems.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={mostPurchasedItems} layout="vertical">
                    <defs>
                      <linearGradient id="purchaseGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    <Legend />
                    <Bar dataKey="quantity" fill="url(#purchaseGradient)" name="Units Purchased" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  <p>No purchase data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-indigo-100 bg-gradient-to-br from-indigo-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-600" />
                Most Interacted Sellers
              </CardTitle>
              <CardDescription>Agencies you order from most frequently</CardDescription>
            </CardHeader>
            <CardContent>
              {mostInteractedSellers.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={mostInteractedSellers} layout="vertical">
                    <defs>
                      <linearGradient id="sellerGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.9}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    <Legend />
                    <Bar dataKey="orders" fill="url(#sellerGradient)" name="Orders Placed" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  <p>No seller interaction data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Monthly Spending and Monthly Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg border-2 border-teal-100 bg-gradient-to-br from-teal-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal-600" />
                Total Spending by Month
              </CardTitle>
              <CardDescription>Your monthly expenditure trend</CardDescription>
            </CardHeader>
            <CardContent>
              {monthlySpendingData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlySpendingData}>
                    <defs>
                      <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" style={{ fontSize: '12px' }} />
                    <YAxis style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: any) => `₹${value.toLocaleString()}`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="spending" 
                      stroke="#14b8a6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorSpending)" 
                      name="Spending" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No spending data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-purple-100 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-purple-600" />
                Monthly Orders Placed
              </CardTitle>
              <CardDescription>Number of orders placed per month</CardDescription>
            </CardHeader>
            <CardContent>
              {monthlyOrdersData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyOrdersData}>
                    <defs>
                      <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={1}/>
                        <stop offset="95%" stopColor="#a78bfa" stopOpacity={1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" style={{ fontSize: '12px' }} />
                    <YAxis style={{ fontSize: '12px' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="orders" 
                      stroke="#8b5cf6" 
                      strokeWidth={3} 
                      dot={{ r: 6, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} 
                      name="Orders"
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <p>No order data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
};
