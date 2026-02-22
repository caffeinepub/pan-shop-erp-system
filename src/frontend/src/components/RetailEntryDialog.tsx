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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAddRetailEntry, useUpdateRetailEntry } from '../hooks/useQueries';
import { ExternalBlob, type RetailEntry } from '../backend';
import { Upload, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

interface RetailEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entryType: 'income' | 'expense';
  entry?: RetailEntry | null;
}

export default function RetailEntryDialog({ open, onOpenChange, entryType, entry }: RetailEntryDialogProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [billImage, setBillImage] = useState<ExternalBlob | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const addRetailEntry = useAddRetailEntry();
  const updateRetailEntry = useUpdateRetailEntry();

  const isEditMode = !!entry;

  useEffect(() => {
    if (entry) {
      setDescription(entry.description);
      setAmount(entry.amount.toString());
      setBillImage(entry.billImage || null);
      // Convert nanoseconds to milliseconds for Date object
      setSelectedDate(new Date(Number(entry.date) / 1000000));
    } else {
      setDescription('');
      setAmount('');
      setBillImage(null);
      setSelectedDate(new Date());
    }
    setUploadProgress(0);
  }, [entry, open]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });
      setBillImage(blob);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Convert JavaScript Date to nanoseconds timestamp
    const dateInNanoseconds = BigInt(selectedDate.getTime()) * 1000000n;

    const entryData: RetailEntry = {
      description,
      amount: BigInt(amount),
      billImage: billImage || undefined,
      createdAt: entry?.createdAt || BigInt(Date.now()) * 1000000n,
      date: dateInNanoseconds,
    };

    try {
      if (isEditMode && entry) {
        await updateRetailEntry.mutateAsync({ description: entry.description, entry: entryData });
      } else {
        await addRetailEntry.mutateAsync(entryData);
      }
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save entry:', error);
    }
  };

  const isLoading = addRetailEntry.isPending || updateRetailEntry.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-background z-50">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? `Edit ${entryType === 'income' ? 'Income' : 'Expense'}` : `Add ${entryType === 'income' ? 'Income' : 'Expense'}`}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              disabled={isEditMode}
            />
          </div>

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
            <Label htmlFor="date">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedDate, 'dd MMM yyyy')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="billImage">Bill Image (Optional)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="billImage"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="flex-1"
              />
              <Upload className="h-5 w-5 text-muted-foreground" />
            </div>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="text-sm text-muted-foreground">Uploading: {uploadProgress}%</div>
            )}
            {billImage && (
              <div className="text-sm text-green-600">Image uploaded successfully</div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : isEditMode ? 'Update Entry' : 'Add Entry'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
