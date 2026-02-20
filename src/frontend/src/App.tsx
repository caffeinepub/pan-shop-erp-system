import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CompanyDetailsPage from './pages/CompanyDetailsPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import SupplierDashboardPage from './pages/SupplierDashboardPage';
import BillingPage from './pages/BillingPage';
import DepotPage from './pages/DepotPage';
import PurchaseOrdersPage from './pages/PurchaseOrdersPage';
import SalesPage from './pages/SalesPage';
import PaymentsPage from './pages/PaymentsPage';
import RetailAccountPage from './pages/RetailAccountPage';
import MonthlyReportPage from './pages/MonthlyReportPage';
import RemindersPage from './pages/RemindersPage';
import ProfileSetupDialog from './components/ProfileSetupDialog';

function RootComponent() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <>
      {isAuthenticated ? (
        <Layout>
          <Outlet />
        </Layout>
      ) : (
        <Outlet />
      )}
      {showProfileSetup && <ProfileSetupDialog open={showProfileSetup} />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent
});

function IndexComponent() {
  const { identity } = useInternetIdentity();
  return identity ? <DashboardPage /> : <LoginPage />;
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: IndexComponent
});

const companyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/company',
  component: CompanyDetailsPage
});

const customersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers',
  component: CustomerDashboardPage
});

const suppliersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/suppliers',
  component: SupplierDashboardPage
});

const billingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/billing',
  component: BillingPage
});

const depotRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/depot',
  component: DepotPage
});

const purchaseOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/purchase-orders',
  component: PurchaseOrdersPage
});

const salesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales',
  component: SalesPage
});

const paymentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payments',
  component: PaymentsPage
});

const retailAccountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/retail-account',
  component: RetailAccountPage
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports',
  component: MonthlyReportPage
});

const remindersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reminders',
  component: RemindersPage
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  companyRoute,
  customersRoute,
  suppliersRoute,
  billingRoute,
  depotRoute,
  purchaseOrdersRoute,
  salesRoute,
  paymentsRoute,
  retailAccountRoute,
  reportsRoute,
  remindersRoute
]);

const router = createRouter({ routeTree });

export default function App() {
  return <RouterProvider router={router} />;
}
