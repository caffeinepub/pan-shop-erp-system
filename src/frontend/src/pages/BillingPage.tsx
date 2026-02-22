import React, { useState } from 'react';
import { useGetAllBillings, useDeleteBilling, useGetAllCustomers } from '../hooks/useQueries';
import BillingFormDialog from '../components/BillingFormDialog';
import ThermalPrintPreview from '../components/ThermalPrintPreview';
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
import { Plus, Edit, Trash2, Printer } from 'lucide-react';
import type { Billing } from '../backend';

export default function BillingPage() {
  const { data: billings = [], isLoading } = useGetAllBillings();
  const { data: customers = [] } = useGetAllCustomers();
  const deleteBilling = useDeleteBilling();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBilling, setEditingBilling] = useState<Billing | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [billingToDelete, setBillingToDelete] = useState<Billing | null>(null);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [billingToPrint, setBillingToPrint] = useState<Billing | null>(null);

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

  const handlePrintClick = (billing: Billing) => {
    setBillingToPrint(billing);
    setPrintPreviewOpen(true);
  };

  const getCustomerName = (customerCode: string) => {
    const customer = customers.find(c => c.customerCode === customerCode);
    return customer?.companyName || customerCode;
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
        {billings.map((billing) => {
          const grandTotal = Number(billing.totalAmount) + billing.previousBalance;
          const isPaid = billing.pendingAmount === 0;
          
          return (
            <div key={billing.customerCode} className="border rounded-lg p-6 space-y-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{getCustomerName(billing.customerCode)}</h3>
                  <p className="text-sm text-muted-foreground">
                    Code: {billing.customerCode} • {new Date(Number(billing.createdAt) / 1000000).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Badge variant={billing.customerType === 'wholesaler' ? 'default' : 'secondary'}>
                    {billing.customerType === 'wholesaler' ? 'Wholesaler' : 'Retailer'}
                  </Badge>
                  <Badge variant={isPaid ? 'default' : 'destructive'}>
                    {isPaid ? 'Paid' : 'Pending'}
                  </Badge>
                </div>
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
                              Qty: {item.quantity.toString()} × ₹{item.rate.toString()}
                            </p>
                          </div>
                          <p className="font-semibold">₹{item.totalAmount.toString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Previous Balance:</span>
                  <span className="font-medium">₹{billing.previousBalance.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Current Bill:</span>
                  <span className="font-medium">₹{billing.totalAmount.toString()}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Grand Total:</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Paid Amount:</span>
                  <span className="font-medium text-green-600">₹{billing.paidAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span className={billing.pendingAmount > 0 ? 'text-red-600' : 'text-green-600'}>
                    Pending Amount:
                  </span>
                  <span className={billing.pendingAmount > 0 ? 'text-red-600' : 'text-green-600'}>
                    ₹{billing.pendingAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePrintClick(billing)}
                >
                  <Printer className="h-4 w-4 mr-1" />
                  Print
                </Button>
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
          );
        })}
      </div>

      {billings.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No billing records yet. Create your first billing!
        </div>
      )}

      <BillingFormDialog open={dialogOpen} onOpenChange={setDialogOpen} billing={editingBilling} />

      {billingToPrint && (
        <ThermalPrintPreview
          open={printPreviewOpen}
          onOpenChange={setPrintPreviewOpen}
          billing={billingToPrint}
          customerName={getCustomerName(billingToPrint.customerCode)}
        />
      )}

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
