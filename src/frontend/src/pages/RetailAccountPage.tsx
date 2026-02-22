import React, { useState, useMemo } from 'react';
import { useGetAllRetailEntries, useDeleteRetailEntry } from '../hooks/useQueries';
import RetailEntryDialog from '../components/RetailEntryDialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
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
import { Plus, Edit, Trash2, Image as ImageIcon, CalendarIcon } from 'lucide-react';
import type { RetailEntry } from '../backend';
import { format } from 'date-fns';

export default function RetailAccountPage() {
  const { data: entries = [], isLoading } = useGetAllRetailEntries();
  const deleteRetailEntry = useDeleteRetailEntry();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [editingEntry, setEditingEntry] = useState<RetailEntry | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<RetailEntry | null>(null);
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
  const [toDate, setToDate] = useState<Date | undefined>(undefined);

  const incomeEntries = entries.filter((e) => e.description.toLowerCase().includes('income'));
  const expenseEntries = entries.filter((e) => !e.description.toLowerCase().includes('income'));

  // Filter entries by date range
  const filterByDateRange = (entries: RetailEntry[]) => {
    return entries.filter((entry) => {
      const entryDate = new Date(Number(entry.date) / 1000000);
      
      if (fromDate && toDate) {
        const from = new Date(fromDate);
        from.setHours(0, 0, 0, 0);
        const to = new Date(toDate);
        to.setHours(23, 59, 59, 999);
        return entryDate >= from && entryDate <= to;
      } else if (fromDate) {
        const from = new Date(fromDate);
        from.setHours(0, 0, 0, 0);
        return entryDate >= from;
      } else if (toDate) {
        const to = new Date(toDate);
        to.setHours(23, 59, 59, 999);
        return entryDate <= to;
      }
      return true;
    });
  };

  // Sort entries by date (most recent first)
  const sortByDate = (entries: RetailEntry[]) => {
    return [...entries].sort((a, b) => Number(b.date) - Number(a.date));
  };

  const filteredIncomeEntries = useMemo(() => {
    return sortByDate(filterByDateRange(incomeEntries));
  }, [incomeEntries, fromDate, toDate]);

  const filteredExpenseEntries = useMemo(() => {
    return sortByDate(filterByDateRange(expenseEntries));
  }, [expenseEntries, fromDate, toDate]);

  const totalIncome = filteredIncomeEntries.reduce((sum, entry) => sum + entry.amount, 0n);
  const totalExpenses = filteredExpenseEntries.reduce((sum, entry) => sum + entry.amount, 0n);

  const handleAddEntry = (type: 'income' | 'expense') => {
    setEntryType(type);
    setEditingEntry(null);
    setDialogOpen(true);
  };

  const handleEditEntry = (entry: RetailEntry, type: 'income' | 'expense') => {
    setEntryType(type);
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  const handleDeleteClick = (entry: RetailEntry) => {
    setEntryToDelete(entry);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (entryToDelete) {
      try {
        await deleteRetailEntry.mutateAsync(entryToDelete.description);
        setDeleteDialogOpen(false);
        setEntryToDelete(null);
      } catch (error) {
        console.error('Failed to delete entry:', error);
      }
    }
  };

  const formatDate = (dateNano: bigint) => {
    const date = new Date(Number(dateNano) / 1000000);
    return format(date, 'dd MMM yyyy');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-muted-foreground">Loading retail account...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Retail Account</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-6">
          <p className="text-sm text-muted-foreground">Total Income</p>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">{totalIncome.toString()}</p>
        </div>
        <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-6">
          <p className="text-sm text-muted-foreground">Total Expenses</p>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">{totalExpenses.toString()}</p>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="border rounded-lg p-4 bg-card">
        <h3 className="text-sm font-semibold mb-3">Filter by Date Range</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="from-date" className="text-sm mb-2 block">From</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="from-date"
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {fromDate ? format(fromDate, 'dd MMM yyyy') : 'Select date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background" align="start">
                <Calendar
                  mode="single"
                  selected={fromDate}
                  onSelect={setFromDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="to-date" className="text-sm mb-2 block">To</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="to-date"
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {toDate ? format(toDate, 'dd MMM yyyy') : 'Select date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background" align="start">
                <Calendar
                  mode="single"
                  selected={toDate}
                  onSelect={setToDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          {(fromDate || toDate) && (
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setFromDate(undefined);
                  setToDate(undefined);
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="income" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="income">Income</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleAddEntry('income')}>
              <Plus className="h-4 w-4 mr-2" />
              Add Income
            </Button>
          </div>
          <div className="space-y-3">
            {filteredIncomeEntries.map((entry, index) => (
              <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold">{entry.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(entry.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">{entry.amount.toString()}</p>
                    {entry.billImage && <ImageIcon className="h-4 w-4 text-muted-foreground" />}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditEntry(entry, 'income')}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteClick(entry)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredIncomeEntries.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                {fromDate || toDate ? 'No income entries found for the selected date range.' : 'No income entries yet. Add your first income!'}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleAddEntry('expense')}>
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </div>
          <div className="space-y-3">
            {filteredExpenseEntries.map((entry, index) => (
              <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold">{entry.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(entry.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold text-red-600 dark:text-red-400">{entry.amount.toString()}</p>
                    {entry.billImage && <ImageIcon className="h-4 w-4 text-muted-foreground" />}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditEntry(entry, 'expense')}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteClick(entry)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredExpenseEntries.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                {fromDate || toDate ? 'No expense entries found for the selected date range.' : 'No expense entries yet. Add your first expense!'}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <RetailEntryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entryType={entryType}
        entry={editingEntry}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the entry "{entryToDelete?.description}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteRetailEntry.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
