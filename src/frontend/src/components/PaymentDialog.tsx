import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddPayment, useUpdatePayment } from '../hooks/useQueries';
import { Variant_cash_online, type Payment } from '../backend';

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment?: Payment | null;
}

export default function PaymentDialog({ open, onOpenChange, payment }: PaymentDialogProps) {
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<Variant_cash_online>(Variant_cash_online.cash);

  const addPayment = useAddPayment();
  const updatePayment = useUpdatePayment();

  const isEditMode = !!payment;

  useEffect(() => {
    if (payment) {
      setAmount(payment.amount.toString());
      setPaymentMode(payment.paymentMode);
    } else {
      setAmount('');
      setPaymentMode(Variant_cash_online.cash);
    }
  }, [payment, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const paymentData: Payment = {
      amount: BigInt(amount),
      paymentMode,
      createdAt: payment?.createdAt || BigInt(Date.now()) * 1000000n,
    };

    try {
      if (isEditMode && payment) {
        await updatePayment.mutateAsync({ paymentKey: payment.amount.toString(), payment: paymentData });
      } else {
        await addPayment.mutateAsync(paymentData);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save payment:', error);
    }
  };

  const isLoading = addPayment.isPending || updatePayment.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-background">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Payment' : 'Add Payment'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentMode">Payment Mode</Label>
            <Select
              value={paymentMode}
              onValueChange={(value) => setPaymentMode(value as Variant_cash_online)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Variant_cash_online.cash}>Cash</SelectItem>
                <SelectItem value={Variant_cash_online.online}>Online</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEditMode ? 'Update Payment' : 'Add Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
