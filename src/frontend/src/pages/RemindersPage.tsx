import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { useGetAllPurchaseOrders, useGetAllPayments } from '../hooks/useQueries';
import { Bell, AlertCircle } from 'lucide-react';

export default function RemindersPage() {
  const [reminderDay, setReminderDay] = useState(() => {
    return localStorage.getItem('reminderDay') || '1';
  });

  const { data: purchaseOrders = [] } = useGetAllPurchaseOrders();
  const { data: payments = [] } = useGetAllPayments();

  useEffect(() => {
    localStorage.setItem('reminderDay', reminderDay);
  }, [reminderDay]);

  const currentDay = new Date().getDate();
  const isReminderDay = currentDay.toString() === reminderDay;

  const pendingOrders = purchaseOrders.filter(po => Number(po.pendingQuantity) > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reminders</h1>
        <p className="text-muted-foreground">Set up monthly reminders for pending items</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reminder Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="reminderDay">Monthly Reminder Day (1-31)</Label>
            <Input
              id="reminderDay"
              type="number"
              min="1"
              max="31"
              value={reminderDay}
              onChange={(e) => setReminderDay(e.target.value)}
              className="max-w-xs"
            />
            <p className="text-sm text-muted-foreground">
              Reminders will be shown on day {reminderDay} of each month
            </p>
          </div>
        </CardContent>
      </Card>

      {isReminderDay && (
        <Card className="border-orange-500 bg-orange-50 dark:bg-orange-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
              <Bell className="h-5 w-5" />
              Today's Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 dark:text-orange-300">
              It's reminder day! Check pending items below.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-orange-600" />
            Pending Purchase Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No pending orders. All orders are complete!
            </p>
          ) : (
            <div className="space-y-3">
              {pendingOrders.map((order, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Supplier: {order.supplierCode}</p>
                    <p className="text-sm text-muted-foreground">
                      Pending: {order.pendingQuantity.toString()} units
                    </p>
                  </div>
                  <span className="text-orange-600 font-semibold">Action Required</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Total payments recorded: {payments.length}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
