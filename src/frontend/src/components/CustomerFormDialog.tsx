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
import { useAddCustomer, useUpdateCustomer } from '../hooks/useQueries';
import { CustomerType, type CustomerProfile } from '../backend';
import { Plus, X } from 'lucide-react';

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: CustomerProfile | null;
}

export default function CustomerFormDialog({ open, onOpenChange, customer }: CustomerFormDialogProps) {
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>(CustomerType.wholesaler);
  const [contacts, setContacts] = useState<Array<{ name: string; phoneNumber: string }>>([
    { name: '', phoneNumber: '' },
  ]);

  const addCustomer = useAddCustomer();
  const updateCustomer = useUpdateCustomer();

  const isEditMode = !!customer;

  useEffect(() => {
    if (customer) {
      setCompanyName(customer.companyName);
      setAddress(customer.address);
      setPhoneNumber(customer.phoneNumber);
      setCustomerType(customer.customerType);
      setContacts(customer.contacts.length > 0 ? customer.contacts : [{ name: '', phoneNumber: '' }]);
    } else {
      setCompanyName('');
      setAddress('');
      setPhoneNumber('');
      setCustomerType(CustomerType.wholesaler);
      setContacts([{ name: '', phoneNumber: '' }]);
    }
  }, [customer, open]);

  const handleAddContact = () => {
    setContacts([...contacts, { name: '', phoneNumber: '' }]);
  };

  const handleRemoveContact = (index: number) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((_, i) => i !== index));
    }
  };

  const handleContactChange = (index: number, field: 'name' | 'phoneNumber', value: string) => {
    const newContacts = [...contacts];
    newContacts[index][field] = value;
    setContacts(newContacts);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validContacts = contacts.filter((c) => c.name.trim() && c.phoneNumber.trim());

    const profile: CustomerProfile = {
      companyName,
      customerCode: customer?.customerCode || '',
      address,
      phoneNumber,
      customerType,
      contacts: validContacts,
    };

    try {
      if (isEditMode && customer) {
        await updateCustomer.mutateAsync({ customerCode: customer.customerCode, profile });
      } else {
        await addCustomer.mutateAsync(profile);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save customer:', error);
    }
  };

  const isLoading = addCustomer.isPending || updateCustomer.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background z-50">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerType">Customer Type</Label>
            <Select
              value={customerType}
              onValueChange={(value) => setCustomerType(value as CustomerType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CustomerType.wholesaler}>Wholesaler</SelectItem>
                <SelectItem value={CustomerType.retailer}>Retailer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Contact Persons</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddContact}>
                <Plus className="h-4 w-4 mr-1" />
                Add Contact
              </Button>
            </div>
            {contacts.map((contact, index) => (
              <div key={index} className="flex gap-2 items-start">
                <div className="flex-1 space-y-2">
                  <Input
                    placeholder="Contact Name"
                    value={contact.name}
                    onChange={(e) => handleContactChange(index, 'name', e.target.value)}
                  />
                  <Input
                    placeholder="Contact Phone"
                    value={contact.phoneNumber}
                    onChange={(e) => handleContactChange(index, 'phoneNumber', e.target.value)}
                  />
                </div>
                {contacts.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveContact(index)}
                    className="mt-1"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEditMode ? 'Update Customer' : 'Add Customer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
