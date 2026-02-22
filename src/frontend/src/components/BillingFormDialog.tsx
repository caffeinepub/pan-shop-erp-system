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
import {
  useGetAllCustomers,
  useGetAllPurchaseOrders,
  useCreateBilling,
  useUpdateBilling,
} from '../hooks/useQueries';
import { CustomerType, type Billing, type BillingLineItem } from '../backend';
import { Plus, Trash2 } from 'lucide-react';
import { useActor } from '../hooks/useActor';

interface BillingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  billing?: Billing | null;
}

export default function BillingFormDialog({ open, onOpenChange, billing }: BillingFormDialogProps) {
  const [customerCode, setCustomerCode] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>(CustomerType.wholesaler);
  const [lineItems, setLineItems] = useState<BillingLineItem[]>([
    { productName: '', quantity: 0n, rate: 0n, totalAmount: 0n },
  ]);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [previousBalance, setPreviousBalance] = useState<number>(0);

  const { data: customers = [] } = useGetAllCustomers();
  const { data: purchaseOrders = [] } = useGetAllPurchaseOrders();
  const createBilling = useCreateBilling();
  const updateBilling = useUpdateBilling();
  const { actor } = useActor();

  const isEditMode = !!billing;

  useEffect(() => {
    if (billing) {
      setCustomerCode(billing.customerCode);
      setCustomerType(billing.customerType);
      setLineItems(billing.lineItems.length > 0 ? billing.lineItems : [
        { productName: '', quantity: 0n, rate: 0n, totalAmount: 0n },
      ]);
      setPaidAmount(billing.paidAmount);
      setPreviousBalance(billing.previousBalance);
    } else {
      setCustomerCode('');
      setCustomerType(CustomerType.wholesaler);
      setLineItems([{ productName: '', quantity: 0n, rate: 0n, totalAmount: 0n }]);
      setPaidAmount(0);
      setPreviousBalance(0);
    }
  }, [billing, open]);

  const handleCustomerChange = async (code: string) => {
    setCustomerCode(code);
    const customer = customers.find((c) => c.customerCode === code);
    if (customer) {
      setCustomerType(customer.customerType);
      
      // Fetch previous balance for this customer
      if (!isEditMode && actor) {
        try {
          const balance = await actor.getCustomerPendingBalance(code);
          setPreviousBalance(balance);
        } catch (error) {
          console.error('Failed to fetch pending balance:', error);
          setPreviousBalance(0);
        }
      }
    }
  };

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { productName: '', quantity: 0n, rate: 0n, totalAmount: 0n }]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const handleLineItemChange = (index: number, field: keyof BillingLineItem, value: string) => {
    const newLineItems = [...lineItems];
    const item = newLineItems[index];

    if (field === 'productName') {
      item.productName = value;

      const mostRecentPurchase = purchaseOrders
        .flatMap((po) => po.lineItems)
        .filter((li) => li.productName.toLowerCase() === value.toLowerCase())
        .sort((a, b) => Number(b.rate - a.rate))[0];

      if (mostRecentPurchase) {
        const priceToUse =
          customerType === CustomerType.wholesaler
            ? mostRecentPurchase.wholesaleAmount
            : mostRecentPurchase.retailPrice;
        item.rate = priceToUse;
        item.totalAmount = item.quantity * priceToUse;
      }
    } else if (field === 'quantity') {
      item.quantity = BigInt(value || '0');
      item.totalAmount = item.quantity * item.rate;
    } else if (field === 'rate') {
      item.rate = BigInt(value || '0');
      item.totalAmount = item.quantity * item.rate;
    }

    setLineItems(newLineItems);
  };

  const currentBillTotal = lineItems.reduce((sum, item) => sum + item.totalAmount, 0n);
  const grandTotal = Number(currentBillTotal) + previousBalance;
  const pendingAmount = grandTotal - paidAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validLineItems = lineItems.filter((item) => item.productName.trim() && item.quantity > 0n);

    const billingData: Billing = {
      customerCode,
      customerType,
      lineItems: validLineItems,
      totalAmount: currentBillTotal,
      paidAmount,
      pendingAmount,
      previousBalance,
      createdAt: billing?.createdAt || BigInt(Date.now()) * 1000000n,
    };

    try {
      if (isEditMode && billing) {
        await updateBilling.mutateAsync({ customerCode: billing.customerCode, billing: billingData });
      } else {
        await createBilling.mutateAsync(billingData);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save billing:', error);
    }
  };

  const isLoading = createBilling.isPending || updateBilling.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background z-50">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Billing' : 'Create Billing'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer">Customer</Label>
              <Select value={customerCode} onValueChange={handleCustomerChange} disabled={isEditMode}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.customerCode} value={customer.customerCode}>
                      {customer.companyName} ({customer.customerCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Customer Type</Label>
              <Input value={customerType} disabled className="bg-muted" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddLineItem}>
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </div>
            {lineItems.map((item, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Item {index + 1}</span>
                  {lineItems.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveLineItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label>Product Name</Label>
                    <Input
                      value={item.productName}
                      onChange={(e) => handleLineItemChange(index, 'productName', e.target.value)}
                      placeholder="Product name"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      value={item.quantity.toString()}
                      onChange={(e) => handleLineItemChange(index, 'quantity', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Rate (₹)</Label>
                    <Input
                      type="number"
                      value={item.rate.toString()}
                      onChange={(e) => handleLineItemChange(index, 'rate', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Total (₹)</Label>
                    <Input value={item.totalAmount.toString()} disabled className="bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
            <h3 className="font-semibold">Payment Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Previous Balance (₹)</Label>
                <Input value={previousBalance.toFixed(2)} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Current Bill Total (₹)</Label>
                <Input value={currentBillTotal.toString()} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold">Grand Total (₹)</Label>
                <Input value={grandTotal.toFixed(2)} disabled className="bg-muted font-semibold" />
              </div>
              <div className="space-y-2">
                <Label>Paid Amount (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label className={`font-semibold ${pendingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  Pending Amount (₹)
                </Label>
                <Input
                  value={pendingAmount.toFixed(2)}
                  disabled
                  className={`bg-muted font-semibold ${pendingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !customerCode}>
              {isLoading ? 'Saving...' : isEditMode ? 'Update Billing' : 'Create Billing'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
