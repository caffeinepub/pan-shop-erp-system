import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { useGetAllPurchaseOrders, useGetAllBillings, useGetAllRetailEntries } from '../hooks/useQueries';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

export default function MonthlyReportPage() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.toString());

  const { data: purchaseOrders = [] } = useGetAllPurchaseOrders();
  const { data: billings = [] } = useGetAllBillings();
  const { data: retailEntries = [] } = useGetAllRetailEntries();

  const monthlyData = useMemo(() => {
    const year = parseInt(selectedYear);
    const month = parseInt(selectedMonth);

    const filterByMonth = (timestamp: bigint) => {
      const date = new Date(Number(timestamp) / 1000000);
      return date.getFullYear() === year && date.getMonth() === month;
    };

    const monthlySales = billings.filter(billing => filterByMonth(billing.createdAt));
    const monthlyExpenses = retailEntries
      .filter((entry) => !entry.description.toLowerCase().includes('income'))
      .filter(entry => filterByMonth(entry.date));

    const totalSales = monthlySales.reduce((sum, billing) => sum + Number(billing.totalAmount), 0);
    const totalExpenses = monthlyExpenses.reduce((sum, entry) => sum + Number(entry.amount), 0);
    const netProfit = totalSales - totalExpenses;

    return {
      totalSales,
      totalExpenses,
      netProfit,
      salesCount: monthlySales.length,
      expensesCount: monthlyExpenses.length
    };
  }, [selectedYear, selectedMonth, billings, retailEntries]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Monthly Reports</h1>
        <p className="text-muted-foreground">View monthly closing reports and profit/loss</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Period</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Month</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month, idx) => (
                    <SelectItem key={idx} value={idx.toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sales
            </CardTitle>
            <DollarSign className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyData.totalSales.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthlyData.salesCount} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Expenses
            </CardTitle>
            <TrendingDown className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyData.totalExpenses.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthlyData.expensesCount} entries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net Profit/Loss
            </CardTitle>
            <TrendingUp className={`h-5 w-5 ${monthlyData.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${monthlyData.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹{monthlyData.netProfit.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {monthlyData.netProfit >= 0 ? 'Profit' : 'Loss'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <span className="font-medium">Period:</span>
              <span>{months[parseInt(selectedMonth)]} {selectedYear}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b">
              <span className="font-medium">Total Revenue:</span>
              <span className="text-green-600">₹{monthlyData.totalSales.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b">
              <span className="font-medium">Total Expenses:</span>
              <span className="text-red-600">₹{monthlyData.totalExpenses.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold text-lg">Net Result:</span>
              <span className={`font-bold text-lg ${monthlyData.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ₹{monthlyData.netProfit.toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
