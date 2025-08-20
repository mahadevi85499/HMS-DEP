import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Clock, CheckCircle, XCircle, AlertTriangle, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  isAvailable?: boolean;
}

interface Order {
  id: string;
  tableNumber: string;
  customerName?: string;
  items: OrderItem[];
  status: string;
  totalAmount: number;
  createdAt: string;
}

const KitchenReview = () => {
  const queryClient = useQueryClient();

  // Fetch orders pending kitchen review
  const { data: orders, isLoading } = useQuery({
    queryKey: ['kitchen-orders'],
    queryFn: async () => {
      const response = await fetch('/api/orders?status=kitchen-review');
      if (!response.ok) throw new Error('Failed to fetch orders');
      return response.json();
    },
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Mutation to confirm order availability
  const confirmAvailabilityMutation = useMutation({
    mutationFn: async ({ orderId, itemsAvailability }: { orderId: string; itemsAvailability: Record<string, boolean> }) => {
      const response = await fetch(`/api/orders/${orderId}/confirm-availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemsAvailability }),
      });
      if (!response.ok) throw new Error('Failed to confirm availability');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] });
      toast.success('Order availability confirmed');
    },
    onError: () => {
      toast.error('Failed to confirm availability');
    },
  });

  // Print order mutation
  const printOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await fetch(`/api/orders/${orderId}/print`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to print order');
      return response.json();
    },
    onSuccess: () => {
      toast.success('Order sent to printer');
    },
    onError: () => {
      toast.error('Failed to print order');
    },
  });

  const OrderReviewCard = ({ order }: { order: Order }) => {
    const [itemAvailability, setItemAvailability] = useState<Record<string, boolean>>(
      order.items.reduce((acc, item) => ({ ...acc, [item.menuItemId]: true }), {})
    );

    const handleItemToggle = (menuItemId: string, available: boolean) => {
      setItemAvailability(prev => ({ ...prev, [menuItemId]: available }));
    };

    const handleConfirm = () => {
      confirmAvailabilityMutation.mutate({
        orderId: order.id,
        itemsAvailability: itemAvailability,
      });
    };

    const availableItems = order.items.filter(item => itemAvailability[item.menuItemId]);
    const unavailableItems = order.items.filter(item => !itemAvailability[item.menuItemId]);
    const availableAmount = availableItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
      <Card className="w-full mb-4">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Table {order.tableNumber}
                <Badge variant="outline" className="ml-2">
                  Kitchen Review
                </Badge>
              </div>
              {order.customerName && (
                <p className="text-sm text-muted-foreground mt-1">
                  Customer: {order.customerName}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="space-y-3">
            <h4 className="font-medium mb-3">Check Item Availability:</h4>
            
            {order.items.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={itemAvailability[item.menuItemId]}
                    onCheckedChange={(checked) => 
                      handleItemToggle(item.menuItemId, checked as boolean)
                    }
                    className="data-[state=checked]:bg-green-600"
                  />
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Qty: {item.quantity} × ₹{item.price}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {itemAvailability[item.menuItemId] ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="text-sm font-medium">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}

            {/* Summary */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex justify-between text-sm mb-2">
                <span>Available Items: {availableItems.length}</span>
                <span>Unavailable Items: {unavailableItems.length}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Available Amount:</span>
                <span className="text-green-600">₹{availableAmount.toFixed(2)}</span>
              </div>
              {unavailableItems.length > 0 && (
                <div className="flex items-center gap-2 mt-2 text-amber-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm">Customer will be notified about unavailable items</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleConfirm}
                disabled={confirmAvailabilityMutation.isPending}
                className="flex-1"
                variant={availableItems.length > 0 ? "default" : "destructive"}
              >
                {confirmAvailabilityMutation.isPending ? (
                  "Confirming..."
                ) : availableItems.length > 0 ? (
                  "Confirm & Send to Customer"
                ) : (
                  "Confirm All Unavailable"
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Kitchen Review</h1>
          <div className="text-center py-8">Loading orders...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Kitchen Review</h1>
          <Badge variant="secondary" className="text-lg px-3 py-1">
            {orders?.length || 0} orders pending review
          </Badge>
        </div>

        {orders?.length === 0 ? (
          <Card className="text-center py-8">
            <CardContent>
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">All caught up!</h3>
              <p className="text-muted-foreground">
                No orders pending kitchen review
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders?.map((order: Order) => (
              <OrderReviewCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KitchenReview;
