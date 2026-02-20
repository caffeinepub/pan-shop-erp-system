import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useGetAllCustomers } from '../hooks/useQueries';
import { toast } from 'sonner';
import { useNavigate } from '@tanstack/react-router';

interface SaleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SaleDialog({ open, onOpenChange }: SaleDialogProps) {
  const navigate = useNavigate();
  const { data: customers = [] } = useGetAllCustomers();

  const handleCreateBilling = () => {
    onOpenChange(false);
    navigate({ to: '/billing' });
    toast.info('Please use the Billing page to record sales');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record Sale</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Sales are now recorded through the Billing system. Click below to create a new billing record.
          </p>
          <Button onClick={handleCreateBilling} className="w-full">
            Go to Billing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
