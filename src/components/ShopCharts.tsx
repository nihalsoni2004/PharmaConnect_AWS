import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { getShopOrders } from "@/Services/rdsService";
import { Package, TrendingUp, ShoppingCart, DollarSign } from "lucide-react";

interface ShopChartsProps {
  shopId: string;
}

export const ShopCharts = ({ shopId }: ShopChartsProps) => {
  const [orderStats, setOrderStats] = useState<any[]>([]);
  const [summaryStats, setSummaryStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const orders = await getShopOrders(shopId).catch(() => []);

        // Order status distribution
        const statusCounts = (orders as any[]).reduce((acc: Record<string, number>, order: any) => {
          acc[order.status] = (acc[order.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const orderStatsData = Object.entries(statusCounts).map(([status, count]) => ({
          status,
          count,
        }));

        setOrderStats(orderStatsData);

        // Summary stats
        const totalOrders = orders.length;
        const totalSpent = (orders as any[]).reduce((sum, o: any) => sum + (o.total_amount || 0), 0);
        const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
        const pendingOrders = orders.filter((o: any) => o.status === "PENDING").length;

        setSummaryStats({
          totalOrders,
          totalSpent,
          avgOrderValue,
          pendingOrders,
        });
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (shopId) fetchData();
  }, [shopId]);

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
    <div className="space-y-6">


      {orderStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={orderStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
