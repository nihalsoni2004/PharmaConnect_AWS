import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { getAgencyOrders } from "@/Services/rdsService";
import { medicineService } from "@/Services/amplifyService";
import { Package, TrendingUp, AlertCircle, ShoppingCart } from "lucide-react";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

interface AgencyChartsProps {
  agencyId: string;
}

export const AgencyCharts = ({ agencyId }: AgencyChartsProps) => {
  const [orderStats, setOrderStats] = useState<any[]>([]);
  const [inventoryStats, setInventoryStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [orders, medicines] = await Promise.all([
          getAgencyOrders(agencyId).catch(() => []),
          medicineService.getMedicinesByAgency(agencyId).catch(() => []),
        ]);

        // Order status distribution
        const statusCounts = (orders as any[]).reduce((acc: Record<string, number>, order: any) => {
          acc[order.status] = (acc[order.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const orderStatsData = Object.entries(statusCounts).map(([status, count]) => ({
          name: status,
          value: count,
        }));

        setOrderStats(orderStatsData);

        // Inventory stats
        const totalMedicines = medicines.length;
        const totalStock = medicines.reduce((sum: number, m: any) => sum + (m.quantity || 0), 0);
        const lowStock = medicines.filter((m: any) => (m.quantity || 0) < (m.moq || 10)).length;
        const avgPrice = medicines.length > 0 
          ? medicines.reduce((sum: number, m: any) => sum + (m.sellingPrice || 0), 0) / medicines.length 
          : 0;

        setInventoryStats({
          totalMedicines,
          totalStock,
          lowStock,
          avgPrice,
        });
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (agencyId) fetchData();
  }, [agencyId]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="h-20 bg-gray-200"></CardHeader>
            <CardContent className="h-64 bg-gray-100"></CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Medicines</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{inventoryStats.totalMedicines}</div>
          <p className="text-xs text-muted-foreground">In your inventory</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Stock</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{inventoryStats.totalStock}</div>
          <p className="text-xs text-muted-foreground">Units available</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
          <AlertCircle className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-500">{inventoryStats.lowStock}</div>
          <p className="text-xs text-muted-foreground">Need restocking</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg. Price</CardTitle>
          <ShoppingCart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{inventoryStats.avgPrice.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">Per medicine</p>
        </CardContent>
      </Card>

      {orderStats.length > 0 && (
        <Card className="col-span-full">
          <CardHeader>
            <CardTitle>Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={orderStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {orderStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
