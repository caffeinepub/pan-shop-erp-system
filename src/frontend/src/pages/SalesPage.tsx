import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useGetAllBillings } from '../hooks/useQueries';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import SaleDialog from '../components/SaleDialog';

export default function SalesPage() {
  const { data: billings = [], isLoading } = useGetAllBillings();
  const [showAddDialog, setShowAddDialog] = useState(false);

  const totalSales = billings.reduce((sum, billing) => sum + Number(billing.totalAmount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sales</h1>
          <p className="text-muted-foreground">Track and manage sales transactions</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Record Sale
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Sales</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">₹{totalSales.toLocaleString()}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Sales</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading sales...</div>
          ) : billings.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No sales recorded yet. Record your first sale to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {billings.map((billing, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Customer: {billing.customerCode}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(Number(billing.createdAt) / 1000000).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-lg font-bold">₹{billing.totalAmount.toString()}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <SaleDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
    </div>
  );
}
