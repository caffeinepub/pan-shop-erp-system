import React, { useState } from 'react';
import { useGetAllBillings, useDeleteBilling } from '../hooks/useQueries';
import BillingFormDialog from '../components/BillingFormDialog';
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
import type { Billing } from '../backend';

export default function BillingPage() {
  const { data: billings = [], isLoading } = useGetAllBillings();
  const deleteBilling = useDeleteBilling();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBilling, setEditingBilling] = useState<Billing | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [billingToDelete, setBillingToDelete] = useState<Billing | null>(null);

  const handleAddBilling = () => {
    setEditingBilling(null);
    setDialogOpen(true);
  };

  const handleEditBilling = (billing: Billing) => {
    setEditingBilling(billing);
    setDialogOpen(true);
  };

  const handleDeleteClick = (billing: Billing) => {
    setBillingToDelete(billing);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (billingToDelete) {
      try {
        await deleteBilling.mutateAsync(billingToDelete.customerCode);
        setDeleteDialogOpen(false);
        setBillingToDelete(null);
      } catch (error) {
        console.error('Failed to delete billing:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-muted-foreground">Loading billings...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Billing</h1>
        <Button onClick={handleAddBilling}>
          <Plus className="h-4 w-4 mr-2" />
          Create Billing
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {billings.map((billing) => (
          <div key={billing.customerCode} className="border rounded-lg p-6 space-y-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">Customer: {billing.customerCode}</h3>
                <p className="text-sm text-muted-foreground">
                  {new Date(Number(billing.createdAt) / 1000000).toLocaleDateString()}
                </p>
              </div>
              <Badge variant={billing.customerType === 'wholesaler' ? 'default' : 'secondary'}>
                {billing.customerType === 'wholesaler' ? 'Wholesaler' : 'Retailer'}
              </Badge>
            </div>

            {billing.lineItems.length > 0 && (
              <div className="space-y-2">
                <p className="font-medium text-sm">Line Items:</p>
                <div className="space-y-2">
                  {billing.lineItems.map((item, idx) => (
                    <div key={idx} className="bg-muted/50 rounded p-3 text-sm">
                      <div className="flex justify-between">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-muted-foreground">
                            Qty: {item.quantity.toString()} × Rate: {item.rate.toString()}
                          </p>
                        </div>
                        <p className="font-semibold">{item.totalAmount.toString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t">
              <p className="text-lg font-bold">Total: {billing.totalAmount.toString()}</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditBilling(billing)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteClick(billing)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {billings.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No billing records yet. Create your first billing!
        </div>
      )}

      <BillingFormDialog open={dialogOpen} onOpenChange={setDialogOpen} billing={editingBilling} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the billing record for customer "{billingToDelete?.customerCode}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteBilling.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
