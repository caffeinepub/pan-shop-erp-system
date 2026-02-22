import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGetAllPurchaseOrders, useDeletePurchaseOrder } from '../hooks/useQueries';
import PurchaseOrderDialog from '../components/PurchaseOrderDialog';
import { Plus, Edit, Trash2 } from 'lucide-react';
import type { PurchaseOrder } from '../backend';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function PurchaseOrdersPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  const { data: orders = [], isLoading } = useGetAllPurchaseOrders();
  const deletePurchaseOrder = useDeletePurchaseOrder();

  const handleAddOrder = () => {
    setSelectedOrder(null);
    setDialogOpen(true);
  };

  const handleEditOrder = (order: PurchaseOrder) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  const handleDeleteClick = (supplierCode: string) => {
    setOrderToDelete(supplierCode);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (orderToDelete) {
      await deletePurchaseOrder.mutateAsync(orderToDelete);
      setDeleteDialogOpen(false);
      setOrderToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading purchase orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Purchase Orders</h1>
          <p className="text-muted-foreground">Manage your purchase orders and track inventory</p>
        </div>
        <Button onClick={handleAddOrder}>
          <Plus className="h-4 w-4 mr-2" />
          New Purchase Order
        </Button>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No purchase orders yet</p>
            <Button onClick={handleAddOrder}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Order
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.supplierCode}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Supplier: {order.supplierCode}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditOrder(order)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick(order.supplierCode)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Badge variant="outline">
                      Ordered: {order.orderedQuantity.toString()}
                    </Badge>
                    <Badge variant="outline">
                      Received: {order.receivedQuantity.toString()}
                    </Badge>
                    <Badge variant="outline">
                      Pending: {order.pendingQuantity.toString()}
                    </Badge>
                  </div>

                  {order.lineItems.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">Line Items:</h4>
                      <div className="space-y-2">
                        {order.lineItems.map((item, index) => (
                          <div key={index} className="border rounded-lg p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{item.productName}</span>
                              <span className="text-sm text-muted-foreground">
                                Qty: {item.quantity.toString()}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>
                                <span className="text-muted-foreground">Buying Price: </span>
                                <span className="font-medium">₹{item.rate.toString()}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Total: </span>
                                <span className="font-medium">₹{item.totalAmount.toString()}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                              <div className="space-y-1">
                                <div className="text-xs font-semibold text-primary">Wholesale</div>
                                <div className="text-xs space-y-0.5">
                                  <div>
                                    <span className="text-muted-foreground">Margin: </span>
                                    <span>₹{item.wholesaleMarginAmount.toFixed(2)} ({item.wholesalePercentage.toString()}%)</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Price: </span>
                                    <span className="font-medium">₹{item.wholesaleAmount.toString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-1">
                                <div className="text-xs font-semibold text-secondary">Retail</div>
                                <div className="text-xs space-y-0.5">
                                  <div>
                                    <span className="text-muted-foreground">Margin: </span>
                                    <span>₹{item.retailMarginAmount.toFixed(2)} ({item.retailPercentage.toString()}%)</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Price: </span>
                                    <span className="font-medium">₹{item.retailPrice.toString()}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <PurchaseOrderDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        purchaseOrder={selectedOrder}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this purchase order. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
