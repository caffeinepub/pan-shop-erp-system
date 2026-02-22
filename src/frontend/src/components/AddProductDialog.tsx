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
import { useAddProductToDepot, useUpdateProduct } from '../hooks/useQueries';
import type { ProductInventory } from '../backend';

interface AddProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: ProductInventory | null;
}

export default function AddProductDialog({ open, onOpenChange, product }: AddProductDialogProps) {
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [retailPrice, setRetailPrice] = useState('');

  const addProduct = useAddProductToDepot();
  const updateProduct = useUpdateProduct();

  const isEditMode = !!product;

  useEffect(() => {
    if (product) {
      setProductName(product.productName);
      setQuantity(product.quantity.toString());
      setUnit(product.unit);
      setPurchasePrice(product.sellPricing.purchasePrice.toString());
      setWholesalePrice(product.sellPricing.wholesalePrice.toString());
      setRetailPrice(product.sellPricing.retailPrice.toString());
    } else {
      setProductName('');
      setQuantity('');
      setUnit('');
      setPurchasePrice('');
      setWholesalePrice('');
      setRetailPrice('');
    }
  }, [product, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const purchasePriceNum = BigInt(purchasePrice);
    const wholesalePriceNum = BigInt(wholesalePrice);
    const retailPriceNum = BigInt(retailPrice);
    const salesPriceNum = retailPriceNum;

    const profitPercentage =
      purchasePriceNum > 0n
        ? Number(((salesPriceNum - purchasePriceNum) * 100n) / purchasePriceNum)
        : 0;

    const newProduct: ProductInventory = {
      productName,
      quantity: BigInt(quantity),
      unit,
      sellPricing: {
        purchasePrice: purchasePriceNum,
        salesPrice: salesPriceNum,
        wholesalePrice: wholesalePriceNum,
        retailPrice: retailPriceNum,
        profitPercentage,
      },
    };

    try {
      if (isEditMode && product) {
        await updateProduct.mutateAsync({ productName: product.productName, product: newProduct });
      } else {
        await addProduct.mutateAsync(newProduct);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  };

  const isLoading = addProduct.isPending || updateProduct.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-background z-50">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Product' : 'Add Product'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="productName">Product Name</Label>
            <Input
              id="productName"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
              disabled={isEditMode}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input id="unit" value={unit} onChange={(e) => setUnit(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="purchasePrice">Purchase Price</Label>
            <Input
              id="purchasePrice"
              type="number"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="wholesalePrice">Wholesale Price</Label>
            <Input
              id="wholesalePrice"
              type="number"
              value={wholesalePrice}
              onChange={(e) => setWholesalePrice(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="retailPrice">Retail Price</Label>
            <Input
              id="retailPrice"
              type="number"
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEditMode ? 'Update Product' : 'Add Product'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
