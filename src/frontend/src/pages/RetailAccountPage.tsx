import React, { useState } from 'react';
import { useGetAllExpenses, useDeleteRetailEntry } from '../hooks/useQueries';
import RetailEntryDialog from '../components/RetailEntryDialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import type { Expense } from '../backend';

export default function RetailAccountPage() {
  const { data: expenses = [], isLoading } = useGetAllExpenses();
  const deleteRetailEntry = useDeleteRetailEntry();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [editingEntry, setEditingEntry] = useState<Expense | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<Expense | null>(null);

  const incomeEntries = expenses.filter((e) => e.description.toLowerCase().includes('income'));
  const expenseEntries = expenses.filter((e) => !e.description.toLowerCase().includes('income'));

  const totalIncome = incomeEntries.reduce((sum, entry) => sum + entry.amount, 0n);
  const totalExpenses = expenseEntries.reduce((sum, entry) => sum + entry.amount, 0n);

  const handleAddEntry = (type: 'income' | 'expense') => {
    setEntryType(type);
    setEditingEntry(null);
    setDialogOpen(true);
  };

  const handleEditEntry = (entry: Expense, type: 'income' | 'expense') => {
    setEntryType(type);
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  const handleDeleteClick = (entry: Expense) => {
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
            {incomeEntries.map((entry, index) => (
              <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold">{entry.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(Number(entry.createdAt) / 1000000).toLocaleDateString()}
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
            {incomeEntries.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No income entries yet. Add your first income!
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
            {expenseEntries.map((entry, index) => (
              <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold">{entry.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(Number(entry.createdAt) / 1000000).toLocaleDateString()}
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
            {expenseEntries.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No expense entries yet. Add your first expense!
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
