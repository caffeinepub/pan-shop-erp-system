import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Store, Shield, TrendingUp, Users } from 'lucide-react';

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();

  const features = [
    { icon: Store, title: 'Inventory Management', desc: 'Track wholesale & retail stock' },
    { icon: TrendingUp, title: 'Profit Tracking', desc: 'Auto-calculate margins & profits' },
    { icon: Users, title: 'Customer & Supplier', desc: 'Manage all business contacts' },
    { icon: Shield, title: 'Secure & Reliable', desc: 'Built on Internet Computer' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Store className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold">Pan Shop ERP</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Complete accounting & inventory management for your wholesale and retail business
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {features.map((feature, idx) => (
            <Card key={idx}>
              <CardHeader>
                <feature.icon className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">{feature.title}</CardTitle>
                <CardDescription>{feature.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Login with Internet Identity to access your ERP system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={login}
              disabled={loginStatus === 'logging-in'}
              className="w-full"
              size="lg"
            >
              {loginStatus === 'logging-in' ? 'Logging in...' : 'Login with Internet Identity'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
