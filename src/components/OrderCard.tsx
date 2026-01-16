import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Package, User } from 'lucide-react';

interface OrderCardProps {
  orderId: string;
  buyerName: string;
  medicineName: string;
  variant?: string;
  quantity: number;
  status: 'Pending' | 'Completed';
  orderDate: string;
  totalAmount: number;
}

const OrderCard = ({
  orderId,
  buyerName,
  medicineName,
  variant,
  quantity,
  status,
  orderDate,
  totalAmount,
}: OrderCardProps) => {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground">{orderId}</h3>
              <Badge variant={status === 'Completed' ? 'default' : 'secondary'}>
                {status}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              {buyerName}
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary">₹{totalAmount.toLocaleString()}</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <Calendar className="w-3 h-3" />
              {orderDate}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Package className="w-4 h-4 text-muted-foreground" />
          <span className="text-foreground">
            {medicineName} {variant && `(${variant})`}
          </span>
          <span className="text-muted-foreground">× {quantity}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderCard;
