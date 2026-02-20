import React, { useState } from 'react';
import { useGetAllPurchaseOrders, useDeletePurchaseOrder } from '../hooks/useQueries';
import PurchaseOrderDialog from '../components/PurchaseOrderDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { Plus, Edit, Trash2 } from 'lucide-react';
import type { PurchaseOrder } from '../backend';

export default function PurchaseOrdersPage() {
  const { data: orders = [], isLoading } = useGetAllPurchaseOrders();
  const deletePurchaseOrder = useDeletePurchaseOrder();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<PurchaseOrder | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<PurchaseOrder | null>(null);

  const handleAddOrder = () => {
    setEditingOrder(null);
    setDialogOpen(true);
  };

  const handleEditOrder = (order: PurchaseOrder) => {
    setEditingOrder(order);
    setDialogOpen(true);
  };

  const handleDeleteClick = (order: PurchaseOrder) => {
    setOrderToDelete(order);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (orderToDelete) {
      try {
        await deletePurchaseOrder.mutateAsync(orderToDelete.supplierCode);
        setDeleteDialogOpen(false);
        setOrderToDelete(null);
      } catch (error) {
        console.error('Failed to delete purchase order:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-muted-foreground">Loading purchase orders...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Purchase</h1>
        <Button onClick={handleAddOrder}>
          <Plus className="h-4 w-4 mr-2" />
          Create Order
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {orders.map((order) => (
          <div key={order.supplierCode} className="border rounded-lg p-6 space-y-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">Supplier: {order.supplierCode}</h3>
                <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                  <span>Ordered: {order.orderedQuantity.toString()}</span>
                  <span>Received: {order.receivedQuantity.toString()}</span>
                  <span>Pending: {order.pendingQuantity.toString()}</span>
                </div>
              </div>
              <Badge variant={order.pendingQuantity > 0n ? 'secondary' : 'default'}>
                {order.pendingQuantity > 0n ? 'Pending' : 'Completed'}
              </Badge>
            </div>

            {order.lineItems.length > 0 && (
              <div className="space-y-2">
                <p className="font-medium text-sm">Line Items:</p>
                <div className="space-y-2">
                  {order.lineItems.map((item, idx) => (
                    <div key={idx} className="bg-muted/50 rounded p-3 text-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-muted-foreground">
                            Qty: {item.quantity.toString()} × Rate: {item.rate.toString()} = Total: {item.totalAmount.toString()}
                          </p>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          <p>Wholesale: {item.wholesale.toString()} ({item.wholesalePercentage.toString()}%)</p>
                          <p>Retail: {item.retail.toString()} ({item.retailPercentage.toString()}%)</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEditOrder(order)}
                className="flex-1"
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDeleteClick(order)}
                className="flex-1"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Remove
              </Button>
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No purchase orders yet. Create your first order!
        </div>
      )}

      <PurchaseOrderDialog open={dialogOpen} onOpenChange={setDialogOpen} purchaseOrder={editingOrder} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the purchase order for supplier "{orderToDelete?.supplierCode}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deletePurchaseOrder.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
