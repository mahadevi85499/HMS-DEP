import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle, XCircle, ShoppingCart, Plus, AlertTriangle, Heart, Frown, Smile } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  isAvailable: boolean;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
}

interface OrderAvailabilityData {
  orderId: string;
  tableNumber: string;
  customerName?: string;
  availableItems: OrderItem[];
  unavailableItems: OrderItem[];
  originalAmount: number;
  availableAmount: number;
  createdAt: string;
}

const OrderAvailabilityNotification = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const orderId = searchParams?.get('orderId');
  
  const [showMenu, setShowMenu] = useState(false);
  const [replacementItems, setReplacementItems] = useState<{ menuItemId: string; quantity: number }[]>([]);

  // Fetch order availability data
  const { data: orderData, isLoading } = useQuery({
    queryKey: ['order-availability', orderId],
    queryFn: async () => {
      if (!orderId) throw new Error('No order ID provided');
      const response = await fetch(`/api/orders/${orderId}/availability`);
      if (!response.ok) throw new Error('Failed to fetch order availability');
      return response.json();
    },
    enabled: !!orderId,
  });

  // Fetch menu items for replacement options
  const { data: menuItems } = useQuery({
    queryKey: ['menu-items'],
    queryFn: async () => {
      const response = await fetch('/api/menu');
      if (!response.ok) throw new Error('Failed to fetch menu');
      return response.json();
    },
    enabled: showMenu,
  });

  // Confirm partial order mutation
  const confirmOrderMutation = useMutation({
    mutationFn: async ({ orderId, replacements }: { orderId: string; replacements: { menuItemId: string; quantity: number }[] }) => {
      const response = await fetch(`/api/orders/${orderId}/confirm-partial`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replacementItems: replacements }),
      });
      if (!response.ok) throw new Error('Failed to confirm order');
      return response.json();
    },
    onSuccess: () => {
      toast.success('Order confirmed! Kitchen will start preparing.');
      router.push('/order-tracking?orderId=' + orderId);
    },
    onError: () => {
      toast.error('Failed to confirm order');
    },
  });

  // Cancel order mutation
  const cancelOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PATCH',
      });
      if (!response.ok) throw new Error('Failed to cancel order');
      return response.json();
    },
    onSuccess: () => {
      toast.success('Order cancelled');
      router.push('/menu');
    },
    onError: () => {
      toast.error('Failed to cancel order');
    },
  });

  const handleAddReplacement = (menuItemId: string) => {
    const existing = replacementItems.find(item => item.menuItemId === menuItemId);
    if (existing) {
      setReplacementItems(prev => 
        prev.map(item => 
          item.menuItemId === menuItemId 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setReplacementItems(prev => [...prev, { menuItemId, quantity: 1 }]);
    }
  };

  const handleRemoveReplacement = (menuItemId: string) => {
    setReplacementItems(prev => {
      const existing = prev.find(item => item.menuItemId === menuItemId);
      if (!existing || existing.quantity <= 1) {
        return prev.filter(item => item.menuItemId !== menuItemId);
      }
      return prev.map(item => 
        item.menuItemId === menuItemId 
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );
    });
  };

  const getReplacementAmount = () => {
    return replacementItems.reduce((sum, replacement) => {
      const menuItem = menuItems?.find((item: MenuItem) => item.id === replacement.menuItemId);
      return sum + (menuItem ? menuItem.price * replacement.quantity : 0);
    }, 0);
  };

  const getFinalAmount = () => {
    return (orderData?.availableAmount || 0) + getReplacementAmount();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Checking order availability...</p>
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <Card className="text-center p-8">
          <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Order not found</h3>
          <p className="text-muted-foreground mb-4">The order you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/menu')}>Back to Menu</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="text-center p-6">
          <div className="flex justify-center mb-4">
            {orderData.unavailableItems.length > 0 ? (
              <div className="relative">
                <Frown className="h-16 w-16 text-amber-500" />
                <Heart className="h-6 w-6 text-red-500 absolute -top-1 -right-1 animate-pulse" />
              </div>
            ) : (
              <Smile className="h-16 w-16 text-green-500" />
            )}
          </div>
          <h1 className="text-2xl font-bold mb-2">
            {orderData.unavailableItems.length > 0 ? 'Some items are unavailable' : 'All items available!'}
          </h1>
          <p className="text-muted-foreground">
            Table {orderData.tableNumber} • Order placed at {new Date(orderData.createdAt).toLocaleTimeString()}
          </p>
        </Card>

        {/* Available Items */}
        {orderData.availableItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                Available Items ({orderData.availableItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {orderData.availableItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-medium text-green-600">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Unavailable Items */}
        {orderData.unavailableItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <XCircle className="h-5 w-5" />
                Unfortunately, these items are not available ({orderData.unavailableItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {orderData.unavailableItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <XCircle className="h-5 w-5 text-red-600" />
                      <Frown className="h-3 w-3 text-amber-500 absolute -top-1 -right-1" />
                    </div>
                    <div>
                      <p className="font-medium text-red-900">{item.name}</p>
                      <p className="text-sm text-red-600">Qty: {item.quantity} • Out of stock</p>
                    </div>
                  </div>
                  <span className="font-medium text-red-600 line-through">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              
              {/* Compensation Options */}
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Plus className="h-5 w-5 text-blue-600" />
                  <p className="font-medium text-blue-900">Want to add something else?</p>
                </div>
                <p className="text-sm text-blue-700 mb-3">
                  Browse our menu and add replacement items to complete your order
                </p>
                <Button
                  variant="outline"
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-full border-blue-300 text-blue-700 hover:bg-blue-100"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {showMenu ? 'Hide Menu' : 'Browse Menu & Add Items'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Menu Items for Replacement */}
        {showMenu && menuItems && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Add Replacement Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {menuItems.map((item: MenuItem) => {
                  const replacementQty = replacementItems.find(r => r.menuItemId === item.id)?.quantity || 0;
                  return (
                    <div key={item.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                          <p className="text-lg font-bold text-green-600 mt-2">₹{item.price}</p>
                        </div>
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveReplacement(item.id)}
                          disabled={replacementQty === 0}
                        >
                          -
                        </Button>
                        <span className="w-8 text-center">{replacementQty}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddReplacement(item.id)}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Original Amount:</span>
              <span className="line-through text-muted-foreground">₹{orderData.originalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Available Items:</span>
              <span className="text-green-600">₹{orderData.availableAmount.toFixed(2)}</span>
            </div>
            {replacementItems.length > 0 && (
              <div className="flex justify-between text-sm">
                <span>Replacement Items:</span>
                <span className="text-blue-600">₹{getReplacementAmount().toFixed(2)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-medium text-lg">
              <span>Final Amount:</span>
              <span className="text-green-600">₹{getFinalAmount().toFixed(2)}</span>
            </div>
            
            {orderData.originalAmount > getFinalAmount() && (
              <div className="flex justify-between text-sm text-green-600">
                <span>You save:</span>
                <span>₹{(orderData.originalAmount - getFinalAmount()).toFixed(2)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          {orderData.availableItems.length > 0 ? (
            <Button
              onClick={() => confirmOrderMutation.mutate({ orderId, replacements: replacementItems })}
              disabled={confirmOrderMutation.isPending}
              className="flex-1"
            >
              {confirmOrderMutation.isPending ? (
                "Confirming..."
              ) : (
                `Confirm Order • ₹${getFinalAmount().toFixed(2)}`
              )}
            </Button>
          ) : null}
          
          <Button
            variant="outline"
            onClick={() => cancelOrderMutation.mutate(orderId)}
            disabled={cancelOrderMutation.isPending}
            className="flex-1"
          >
            {cancelOrderMutation.isPending ? "Cancelling..." : "Cancel Order"}
          </Button>
        </div>

        {/* Emotional Support Message */}
        {orderData.unavailableItems.length > 0 && (
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="text-center p-6">
              <Heart className="h-8 w-8 text-red-500 mx-auto mb-3 animate-pulse" />
              <p className="text-sm text-gray-700">
                We're sorry some items aren't available today. Our chef is working hard to bring you the best experience with what we have! 
                💙
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OrderAvailabilityNotification;
