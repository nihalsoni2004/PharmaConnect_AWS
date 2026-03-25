import { useNavigate } from 'react-router-dom';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, Trash2, ShoppingBag, Building2, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useCart } from '@/contexts/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, cartTotal, itemsByAgency, isLoading, placeOrders } = useCart();
  const [isProcessing, setIsProcessing] = React.useState(false);

  const handlePlaceOrder = async () => {
    if (isProcessing) return; // Prevent double-click
    setIsProcessing(true);
    try {
      const success = await placeOrders();
      if (success) {
        navigate('/shop/orders');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMOQChange = (item: any, delta: number) => {
    const moq = item.moq || 24;
    const currentSets = Math.max(1, Math.round(item.quantity / moq));
    const newSets = Math.max(1, currentSets + delta);
    const newQuantity = newSets * moq;
    updateQuantity(item.id, newQuantity);
  };

  const getMOQSets = (item: any) => {
    const moq = item.moq || 24;
    return Math.max(1, Math.round(item.quantity / moq));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="shop" />
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Shopping Cart</h1>
          <p className="text-sm text-muted-foreground">
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
            {itemsByAgency.length > 0 && ` - ${itemsByAgency.length} agencies`}
          </p>
        </div>
        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some medicines to get started</p>
            <Button onClick={() => navigate('/shop/dashboard')}>Browse Medicines</Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {itemsByAgency.map((agency) => (
                <Card key={agency.agencyId} className="overflow-hidden shadow-sm">
                  <CardHeader className="bg-gradient-to-r from-teal-600 to-teal-500 py-3 px-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-sm font-semibold text-white">{agency.agencyName}</CardTitle>
                          <p className="text-xs text-white/80">{agency.items.length} items</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-white">₹{agency.subtotal.toLocaleString()}</p>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <table className="w-full text-sm table-fixed">
                      <thead className="bg-gray-100 text-gray-600">
                        <tr>
                          <th className="text-left py-2 px-3 font-medium w-[38%]">Medicine</th>
                          <th className="text-center py-2 px-2 font-medium w-[18%]">Variant</th>
                          <th className="text-center py-2 px-2 font-medium w-[18%]">Qty</th>
                          <th className="text-right py-2 px-2 font-medium w-[18%]">Total</th>
                          <th className="w-[8%]"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {agency.items.map((item) => {
                          const moq = (item as any).moq || 24;
                          const moqSets = getMOQSets(item);
                          const itemTotal = item.price * item.quantity;
                          return (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="py-2 px-3 w-[38%]">
                                <p className="font-medium text-gray-900 truncate">{item.medicineName}</p>
                                <p className="text-xs text-gray-500">{item.brandName}</p>
                              </td>
                              <td className="py-2 px-2 text-center w-[18%]">
                                {item.variant ? (
                                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">{item.variant}</span>
                                ) : (
                                  <span className="text-xs text-gray-400">-</span>
                                )}
                              </td>
                              <td className="py-2 px-2 w-[18%]">
                                <div className="flex items-center justify-center gap-0.5">
                                  <button className="w-4 h-4 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center" onClick={() => handleMOQChange(item, -1)}>
                                    <Minus className="w-2 h-2" />
                                  </button>
                                  <div className="text-center min-w-[40px]">
                                    <span className="font-semibold text-xs">{item.quantity}</span>
                                    <p className="text-[9px] text-gray-500">{moqSets}x{moq}</p>
                                  </div>
                                  <button className="w-4 h-4 rounded bg-teal-500 hover:bg-teal-600 text-white flex items-center justify-center" onClick={() => handleMOQChange(item, 1)}>
                                    <Plus className="w-2 h-2" />
                                  </button>
                                </div>
                              </td>
                              <td className="py-2 px-2 text-right w-[18%]">
                                <p className="font-semibold text-teal-600 text-xs">₹{itemTotal.toLocaleString()}</p>
                                <p className="text-[9px] text-gray-500">₹{item.price}×{item.quantity}</p>
                              </td>
                              <td className="py-2 px-2 text-center w-[8%]">
                                <button className="w-5 h-5 rounded hover:bg-red-100 flex items-center justify-center text-red-500 mx-auto" onClick={() => removeFromCart(item.id)}>
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div>
              <Card className="sticky top-20 shadow-sm">
                <CardContent className="p-5">
                  <h2 className="text-lg font-bold text-foreground mb-4">Order Summary</h2>
                  <div className="space-y-3 mb-4">
                    {itemsByAgency.map((agency) => (
                      <div key={agency.agencyId} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-teal-600" />
                            <span className="text-sm font-medium text-gray-700">{agency.agencyName}</span>
                          </div>
                          <span className="font-bold text-teal-600">₹{agency.subtotal.toLocaleString()}</span>
                        </div>
                        <div className="space-y-1 text-xs text-gray-500">
                          {agency.items.map((item) => (
                            <div key={item.id} className="flex justify-between">
                              <span className="truncate max-w-[140px]">{item.medicineName} x {item.quantity}</span>
                              <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Separator className="my-4" />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Total Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})</span>
                      <span className="font-medium">₹{cartTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Delivery</span>
                      <span className="text-green-600 font-medium">FREE</span>
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">Grand Total</span>
                        <span className="text-xl font-bold text-teal-600">₹{cartTotal.toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{itemsByAgency.length} separate order{itemsByAgency.length > 1 ? 's' : ''} will be placed</p>
                    </div>
                  </div>
                  <Button onClick={handlePlaceOrder} className="w-full mt-5 bg-teal-600 hover:bg-teal-700" size="lg" disabled={isLoading || isProcessing || cartItems.length === 0}>
                    {isLoading || isProcessing ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing Payment...</>) : (`Pay & Place ${itemsByAgency.length} Order${itemsByAgency.length > 1 ? 's' : ''}`)}
                  </Button>
                  <Button variant="outline" className="w-full mt-2" onClick={() => navigate('/shop/dashboard')}>Continue Shopping</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
