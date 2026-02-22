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
import { useAddSupplier, useUpdateSupplier } from '../hooks/useQueries';
import type { SupplierProfile } from '../backend';
import { Plus, X } from 'lucide-react';

interface SupplierFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: SupplierProfile | null;
}

export default function SupplierFormDialog({ open, onOpenChange, supplier }: SupplierFormDialogProps) {
  const [companyName, setCompanyName] = useState('');
  const [contacts, setContacts] = useState<Array<{ name: string; phoneNumber: string }>>([
    { name: '', phoneNumber: '' },
  ]);

  const addSupplier = useAddSupplier();
  const updateSupplier = useUpdateSupplier();

  const isEditMode = !!supplier;

  useEffect(() => {
    if (supplier) {
      setCompanyName(supplier.companyName);
      setContacts(supplier.contacts.length > 0 ? supplier.contacts : [{ name: '', phoneNumber: '' }]);
    } else {
      setCompanyName('');
      setContacts([{ name: '', phoneNumber: '' }]);
    }
  }, [supplier, open]);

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

    const profile: SupplierProfile = {
      companyName,
      supplierCode: supplier?.supplierCode || '',
      contacts: validContacts,
    };

    try {
      if (isEditMode && supplier) {
        await updateSupplier.mutateAsync({ supplierCode: supplier.supplierCode, profile });
      } else {
        await addSupplier.mutateAsync(profile);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save supplier:', error);
    }
  };

  const isLoading = addSupplier.isPending || updateSupplier.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background z-50">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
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
              {isLoading ? 'Saving...' : isEditMode ? 'Update Supplier' : 'Add Supplier'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
