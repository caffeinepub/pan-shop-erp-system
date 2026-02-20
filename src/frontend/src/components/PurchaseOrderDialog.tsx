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
      wholesale: 0n,
      wholesalePercentage: 0n,
      retail: 0n,
      retailPercentage: 0n,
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
          wholesale: 0n,
          wholesalePercentage: 0n,
          retail: 0n,
          retailPercentage: 0n,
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
          wholesale: 0n,
          wholesalePercentage: 0n,
          retail: 0n,
          retailPercentage: 0n,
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
        wholesale: 0n,
        wholesalePercentage: 0n,
        retail: 0n,
        retailPercentage: 0n,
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
    } else if (field === 'quantity' || field === 'rate') {
      const numValue = BigInt(value || '0');
      item[field] = numValue;
      item.totalAmount = item.quantity * item.rate;
    } else if (field === 'wholesale') {
      const wholesaleValue = BigInt(value || '0');
      item.wholesale = wholesaleValue;
      if (item.rate > 0n) {
        item.wholesalePercentage = (wholesaleValue * 100n) / item.rate;
        item.retail = item.rate - wholesaleValue;
        item.retailPercentage = (item.retail * 100n) / item.rate;
      }
    } else if (field === 'retail') {
      const retailValue = BigInt(value || '0');
      item.retail = retailValue;
      if (item.rate > 0n) {
        item.retailPercentage = (retailValue * 100n) / item.rate;
        item.wholesale = item.rate - retailValue;
        item.wholesalePercentage = (item.wholesale * 100n) / item.rate;
      }
    } else if (field === 'wholesalePercentage') {
      const percentValue = BigInt(value || '0');
      item.wholesalePercentage = percentValue;
      if (item.rate > 0n) {
        item.wholesale = (item.rate * percentValue) / 100n;
        item.retail = item.rate - item.wholesale;
        item.retailPercentage = (item.retail * 100n) / item.rate;
      }
    } else if (field === 'retailPercentage') {
      const percentValue = BigInt(value || '0');
      item.retailPercentage = percentValue;
      if (item.rate > 0n) {
        item.retail = (item.rate * percentValue) / 100n;
        item.wholesale = item.rate - item.retail;
        item.wholesalePercentage = (item.wholesale * 100n) / item.rate;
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background">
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
                    <Label>Rate</Label>
                    <Input
                      type="number"
                      value={item.rate.toString()}
                      onChange={(e) => handleLineItemChange(index, 'rate', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label>Wholesale</Label>
                    <Input
                      type="number"
                      value={item.wholesale.toString()}
                      onChange={(e) => handleLineItemChange(index, 'wholesale', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Wholesale %</Label>
                    <Input
                      type="number"
                      value={item.wholesalePercentage.toString()}
                      onChange={(e) => handleLineItemChange(index, 'wholesalePercentage', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Retail</Label>
                    <Input
                      type="number"
                      value={item.retail.toString()}
                      onChange={(e) => handleLineItemChange(index, 'retail', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Retail %</Label>
                    <Input
                      type="number"
                      value={item.retailPercentage.toString()}
                      onChange={(e) => handleLineItemChange(index, 'retailPercentage', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Total: {item.totalAmount.toString()}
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
