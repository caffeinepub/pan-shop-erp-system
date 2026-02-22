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
import { useGetAllSuppliers, useCreatePurchaseOrder, useUpdatePurchaseOrder } from '../hooks/useQueries';
import type { PurchaseOrder, PurchaseLineItem } from '../backend';
import { Plus, Trash2 } from 'lucide-react';

interface PurchaseOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  purchaseOrder?: PurchaseOrder | null;
}

export default function PurchaseOrderDialog({ open, onOpenChange, purchaseOrder }: PurchaseOrderDialogProps) {
  const [supplierCode, setSupplierCode] = useState('');
  const [lineItems, setLineItems] = useState<PurchaseLineItem[]>([
    {
      productName: '',
      quantity: 0n,
      rate: 0n,
      totalAmount: 0n,
      wholesaleAmount: 0n,
      wholesalePercentage: 0n,
      wholesaleMarginAmount: 0,
      retailPrice: 0n,
      retailPercentage: 0n,
      retailMarginAmount: 0,
    },
  ]);

  const { data: suppliers = [] } = useGetAllSuppliers();
  const createPurchaseOrder = useCreatePurchaseOrder();
  const updatePurchaseOrder = useUpdatePurchaseOrder();

  const isEditMode = !!purchaseOrder;

  useEffect(() => {
    if (purchaseOrder) {
      setSupplierCode(purchaseOrder.supplierCode);
      setLineItems(purchaseOrder.lineItems.length > 0 ? purchaseOrder.lineItems : [
        {
          productName: '',
          quantity: 0n,
          rate: 0n,
          totalAmount: 0n,
          wholesaleAmount: 0n,
          wholesalePercentage: 0n,
          wholesaleMarginAmount: 0,
          retailPrice: 0n,
          retailPercentage: 0n,
          retailMarginAmount: 0,
        },
      ]);
    } else {
      setSupplierCode('');
      setLineItems([
        {
          productName: '',
          quantity: 0n,
          rate: 0n,
          totalAmount: 0n,
          wholesaleAmount: 0n,
          wholesalePercentage: 0n,
          wholesaleMarginAmount: 0,
          retailPrice: 0n,
          retailPercentage: 0n,
          retailMarginAmount: 0,
        },
      ]);
    }
  }, [purchaseOrder, open]);

  const handleAddLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        productName: '',
        quantity: 0n,
        rate: 0n,
        totalAmount: 0n,
        wholesaleAmount: 0n,
        wholesalePercentage: 0n,
        wholesaleMarginAmount: 0,
        retailPrice: 0n,
        retailPercentage: 0n,
        retailMarginAmount: 0,
      },
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const handleLineItemChange = (index: number, field: keyof PurchaseLineItem, value: string) => {
    const newLineItems = [...lineItems];
    const item = newLineItems[index];

    if (field === 'productName') {
      item.productName = value;
    } else if (field === 'quantity') {
      const numValue = BigInt(value || '0');
      item.quantity = numValue;
      item.totalAmount = item.quantity * item.rate;
    } else if (field === 'rate') {
      const rateValue = BigInt(value || '0');
      item.rate = rateValue;
      item.totalAmount = item.quantity * item.rate;

      // Recalculate wholesale based on existing margin amount
      if (rateValue > 0n && item.wholesaleMarginAmount > 0) {
        const marginBigInt = BigInt(Math.round(item.wholesaleMarginAmount));
        item.wholesaleAmount = rateValue + marginBigInt;
        item.wholesalePercentage = BigInt(Math.round((item.wholesaleMarginAmount / Number(rateValue)) * 100));
      }

      // Recalculate retail based on existing margin amount
      if (rateValue > 0n && item.retailMarginAmount > 0) {
        const marginBigInt = BigInt(Math.round(item.retailMarginAmount));
        item.retailPrice = rateValue + marginBigInt;
        item.retailPercentage = BigInt(Math.round((item.retailMarginAmount / Number(rateValue)) * 100));
      }
    } else if (field === 'wholesaleMarginAmount') {
      const marginValue = parseFloat(value || '0');
      item.wholesaleMarginAmount = marginValue;
      
      if (item.rate > 0n) {
        const marginBigInt = BigInt(Math.round(marginValue));
        item.wholesaleAmount = item.rate + marginBigInt;
        item.wholesalePercentage = BigInt(Math.round((marginValue / Number(item.rate)) * 100));
      }
    } else if (field === 'wholesalePercentage') {
      const percentValue = BigInt(value || '0');
      item.wholesalePercentage = percentValue;
      
      if (item.rate > 0n) {
        item.wholesaleMarginAmount = (Number(item.rate) * Number(percentValue)) / 100;
        const marginBigInt = BigInt(Math.round(item.wholesaleMarginAmount));
        item.wholesaleAmount = item.rate + marginBigInt;
      }
    } else if (field === 'wholesaleAmount') {
      const wholesaleValue = BigInt(value || '0');
      item.wholesaleAmount = wholesaleValue;
      
      if (item.rate > 0n) {
        const marginBigInt = wholesaleValue - item.rate;
        item.wholesaleMarginAmount = Number(marginBigInt);
        item.wholesalePercentage = BigInt(Math.round((Number(marginBigInt) / Number(item.rate)) * 100));
      }
    } else if (field === 'retailMarginAmount') {
      const marginValue = parseFloat(value || '0');
      item.retailMarginAmount = marginValue;
      
      if (item.rate > 0n) {
        const marginBigInt = BigInt(Math.round(marginValue));
        item.retailPrice = item.rate + marginBigInt;
        item.retailPercentage = BigInt(Math.round((marginValue / Number(item.rate)) * 100));
      }
    } else if (field === 'retailPercentage') {
      const percentValue = BigInt(value || '0');
      item.retailPercentage = percentValue;
      
      if (item.rate > 0n) {
        item.retailMarginAmount = (Number(item.rate) * Number(percentValue)) / 100;
        const marginBigInt = BigInt(Math.round(item.retailMarginAmount));
        item.retailPrice = item.rate + marginBigInt;
      }
    } else if (field === 'retailPrice') {
      const retailValue = BigInt(value || '0');
      item.retailPrice = retailValue;
      
      if (item.rate > 0n) {
        const marginBigInt = retailValue - item.rate;
        item.retailMarginAmount = Number(marginBigInt);
        item.retailPercentage = BigInt(Math.round((Number(marginBigInt) / Number(item.rate)) * 100));
      }
    }

    setLineItems(newLineItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validLineItems = lineItems.filter((item) => item.productName.trim() && item.quantity > 0n);

    const orderedQuantity = validLineItems.reduce((sum, item) => sum + item.quantity, 0n);

    const order: PurchaseOrder = {
      supplierCode,
      lineItems: validLineItems,
      orderedQuantity,
      receivedQuantity: purchaseOrder?.receivedQuantity || 0n,
      pendingQuantity: purchaseOrder?.pendingQuantity || orderedQuantity,
      products: purchaseOrder?.products || [],
    };

    try {
      if (isEditMode && purchaseOrder) {
        await updatePurchaseOrder.mutateAsync({ supplierCode: purchaseOrder.supplierCode, order });
      } else {
        await createPurchaseOrder.mutateAsync(order);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save purchase order:', error);
    }
  };

  const isLoading = createPurchaseOrder.isPending || updatePurchaseOrder.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-background z-50">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Purchase Order' : 'Create Purchase Order'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="supplier">Supplier</Label>
            <Select value={supplierCode} onValueChange={setSupplierCode} disabled={isEditMode}>
              <SelectTrigger>
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier.supplierCode} value={supplier.supplierCode}>
                    {supplier.companyName} ({supplier.supplierCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                <div className="grid grid-cols-3 gap-3">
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
                    <Label>Buying Price (Rate)</Label>
                    <Input
                      type="number"
                      value={item.rate.toString()}
                      onChange={(e) => handleLineItemChange(index, 'rate', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                
                {/* Wholesale Pricing Section */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-primary">Wholesale Pricing</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Margin Amount (₹)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.wholesaleMarginAmount.toString()}
                        onChange={(e) => handleLineItemChange(index, 'wholesaleMarginAmount', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Margin %</Label>
                      <Input
                        type="number"
                        value={item.wholesalePercentage.toString()}
                        onChange={(e) => handleLineItemChange(index, 'wholesalePercentage', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Wholesale Price</Label>
                      <Input
                        type="number"
                        value={item.wholesaleAmount.toString()}
                        onChange={(e) => handleLineItemChange(index, 'wholesaleAmount', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Retail Pricing Section */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-secondary">Retail Pricing</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Margin Amount (₹)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.retailMarginAmount.toString()}
                        onChange={(e) => handleLineItemChange(index, 'retailMarginAmount', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Margin %</Label>
                      <Input
                        type="number"
                        value={item.retailPercentage.toString()}
                        onChange={(e) => handleLineItemChange(index, 'retailPercentage', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Retail Price</Label>
                      <Input
                        type="number"
                        value={item.retailPrice.toString()}
                        onChange={(e) => handleLineItemChange(index, 'retailPrice', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground pt-2 border-t">
                  Total Amount: ₹{item.totalAmount.toString()}
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !supplierCode}>
              {isLoading ? 'Saving...' : isEditMode ? 'Update Order' : 'Create Order'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
