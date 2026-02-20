import React, { useState } from 'react';
import { useGetAllPayments, useDeletePayment } from '../hooks/useQueries';
import PaymentDialog from '../components/PaymentDialog';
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
import type { Payment } from '../backend';

export default function PaymentsPage() {
  const { data: payments = [], isLoading } = useGetAllPayments();
  const deletePayment = useDeletePayment();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<Payment | null>(null);

  const totalPayments = payments.reduce((sum, payment) => sum + payment.amount, 0n);

  const handleAddPayment = () => {
    setEditingPayment(null);
    setDialogOpen(true);
  };

  const handleEditPayment = (payment: Payment) => {
    setEditingPayment(payment);
    setDialogOpen(true);
  };

  const handleDeleteClick = (payment: Payment) => {
    setPaymentToDelete(payment);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (paymentToDelete) {
      try {
        await deletePayment.mutateAsync(paymentToDelete.amount.toString());
        setDeleteDialogOpen(false);
        setPaymentToDelete(null);
      } catch (error) {
        console.error('Failed to delete payment:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-muted-foreground">Loading payments...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Payments</h1>
        <Button onClick={handleAddPayment}>
          <Plus className="h-4 w-4 mr-2" />
          Add Payment
        </Button>
      </div>

      <div className="bg-primary/10 rounded-lg p-6">
        <p className="text-sm text-muted-foreground">Total Payments</p>
        <p className="text-3xl font-bold">{totalPayments.toString()}</p>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Payment History</h2>
        {payments.map((payment, index) => (
          <div key={index} className="border rounded-lg p-4 flex items-center justify-between hover:shadow-md transition-shadow">
            <div className="flex-1">
              <p className="font-semibold text-lg">{payment.amount.toString()}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(Number(payment.createdAt) / 1000000).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={payment.paymentMode === 'cash' ? 'default' : 'secondary'}>
                {payment.paymentMode === 'cash' ? 'Cash' : 'Online'}
              </Badge>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditPayment(payment)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteClick(payment)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {payments.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No payments recorded yet. Add your first payment!
        </div>
      )}

      <PaymentDialog open={dialogOpen} onOpenChange={setDialogOpen} payment={editingPayment} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the payment of amount "{paymentToDelete?.amount.toString()}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deletePayment.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
