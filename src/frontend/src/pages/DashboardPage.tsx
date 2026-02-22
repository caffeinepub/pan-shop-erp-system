import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useGetAllCustomers, useGetAllSuppliers, useGetAllPurchaseOrders, useGetAllBillings, useGetAllRetailEntries } from '../hooks/useQueries';
import { Users, Truck, ShoppingCart, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { useMemo } from 'react';

export default function DashboardPage() {
  const { data: customers = [] } = useGetAllCustomers();
  const { data: suppliers = [] } = useGetAllSuppliers();
  const { data: purchaseOrders = [] } = useGetAllPurchaseOrders();
  const { data: billings = [] } = useGetAllBillings();
  const { data: retailEntries = [] } = useGetAllRetailEntries();

  const stats = useMemo(() => {
    const totalSales = billings.reduce((sum, billing) => sum + Number(billing.totalAmount), 0);
    const totalExpenses = retailEntries
      .filter((entry) => !entry.description.toLowerCase().includes('income'))
      .reduce((sum, entry) => sum + Number(entry.amount), 0);
    const pendingOrders = purchaseOrders.filter(po => Number(po.pendingQuantity) > 0).length;

    return {
      customers: customers.length,
      suppliers: suppliers.length,
      pendingOrders,
      totalSales,
      totalExpenses,
      netProfit: totalSales - totalExpenses
    };
  }, [customers, suppliers, purchaseOrders, billings, retailEntries]);

  const statCards = [
    { title: 'Total Customers', value: stats.customers, icon: Users, color: 'text-blue-600' },
    { title: 'Total Suppliers', value: stats.suppliers, icon: Truck, color: 'text-green-600' },
    { title: 'Pending Orders', value: stats.pendingOrders, icon: ShoppingCart, color: 'text-orange-600' },
    { title: 'Total Sales', value: `₹${stats.totalSales.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600' },
    { title: 'Total Expenses', value: `₹${stats.totalExpenses.toLocaleString()}`, icon: TrendingDown, color: 'text-red-600' },
    { title: 'Net Profit', value: `₹${stats.netProfit.toLocaleString()}`, icon: TrendingUp, color: stats.netProfit >= 0 ? 'text-green-600' : 'text-red-600' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your business operations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat, idx) => (
          <Card key={idx}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <a href="/customers" className="p-4 border rounded-lg hover:bg-accent transition-colors">
              <Users className="h-6 w-6 mb-2 text-primary" />
              <h3 className="font-semibold">Manage Customers</h3>
              <p className="text-sm text-muted-foreground">Add and view customers</p>
            </a>
            <a href="/purchase-orders" className="p-4 border rounded-lg hover:bg-accent transition-colors">
              <ShoppingCart className="h-6 w-6 mb-2 text-primary" />
              <h3 className="font-semibold">Purchase Orders</h3>
              <p className="text-sm text-muted-foreground">Create new orders</p>
            </a>
            <a href="/billing" className="p-4 border rounded-lg hover:bg-accent transition-colors">
              <DollarSign className="h-6 w-6 mb-2 text-primary" />
              <h3 className="font-semibold">Create Billing</h3>
              <p className="text-sm text-muted-foreground">Generate invoices</p>
            </a>
            <a href="/reports" className="p-4 border rounded-lg hover:bg-accent transition-colors">
              <TrendingUp className="h-6 w-6 mb-2 text-primary" />
              <h3 className="font-semibold">View Reports</h3>
              <p className="text-sm text-muted-foreground">Monthly closing reports</p>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
