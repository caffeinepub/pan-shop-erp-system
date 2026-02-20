import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from './ui/button';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Truck, 
  FileText, 
  Warehouse, 
  ShoppingCart, 
  DollarSign, 
  Store, 
  BarChart3, 
  Bell,
  LogOut
} from 'lucide-react';
import { SiCaffeine } from 'react-icons/si';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { clear, identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/company', icon: Building2, label: 'Company' },
    { to: '/customers', icon: Users, label: 'Customers' },
    { to: '/suppliers', icon: Truck, label: 'Suppliers' },
    { to: '/billing', icon: FileText, label: 'Billing' },
    { to: '/depot', icon: Warehouse, label: 'Depot' },
    { to: '/purchase-orders', icon: ShoppingCart, label: 'Purchase' },
    { to: '/sales', icon: DollarSign, label: 'Sales' },
    { to: '/payments', icon: DollarSign, label: 'Payments' },
    { to: '/retail-account', icon: Store, label: 'Retail Account' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
    { to: '/reminders', icon: Bell, label: 'Reminders' }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with Menu Bar */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-14 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <Store className="h-5 w-5 text-primary" />
            <span className="hidden sm:inline">Pan Shop ERP</span>
          </Link>
          
          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="hidden md:flex items-center gap-2 text-sm">
                <div className="text-right">
                  <p className="font-medium">{userProfile.name}</p>
                  <p className="text-xs text-muted-foreground">{userProfile.role}</p>
                </div>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Horizontal Menu Bar */}
        <nav className="border-t bg-muted/40">
          <div className="container px-4">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
              {navItems.map((item) => {
                const isActive = currentPath === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`
                      flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                      transition-colors border-b-2 hover:text-foreground hover:bg-accent/50
                      ${isActive 
                        ? 'border-primary text-foreground bg-accent/50' 
                        : 'border-transparent text-muted-foreground'
                      }
                    `}
                  >
                    <item.icon className="h-4 w-4" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 container px-4 py-6 lg:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t bg-card mt-auto">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 py-6 px-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Pan Shop ERP. All rights reserved.</p>
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-foreground transition-colors"
          >
            Built with <SiCaffeine className="h-4 w-4 text-primary" /> caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
