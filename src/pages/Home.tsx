import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Store } from 'lucide-react';
import Navbar from '@/components/Navbar';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-background to-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-5xl font-bold text-primary">PharmaConnect</h1>
          <p className="text-2xl text-muted-foreground">
            Connecting Care, Beyond Boundaries
          </p>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive B2B medicine supply management platform connecting medical agencies
            and retail pharmacies for seamless ordering and inventory management.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-primary">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Building2 className="w-10 h-10 text-primary" />
              </div>
              <CardTitle className="text-2xl">Medical Agency</CardTitle>
              <CardDescription>
                List medicines, manage inventory, and fulfill orders from retail shops
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={() => navigate('/agency/login')}
              >
                Login
              </Button>
              <Button
                variant="outline"
                className="w-full"
                size="lg"
                onClick={() => navigate('/agency/register')}
              >
                Register
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-accent">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                <Store className="w-10 h-10 text-accent" />
              </div>
              <CardTitle className="text-2xl">Retail Medical Shop</CardTitle>
              <CardDescription>
                Browse medicines, place orders, and manage your pharmacy inventory
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={() => navigate('/shop/login')}
              >
                Login
              </Button>
              <Button
                variant="outline"
                className="w-full"
                size="lg"
                onClick={() => navigate('/shop/register')}
              >
                Register
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-8">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="p-6 bg-card rounded-lg border border-border">
              <h3 className="font-semibold text-lg mb-2">Real-time Inventory</h3>
              <p className="text-sm text-muted-foreground">
                Track medicine stock levels with instant updates across the platform
              </p>
            </div>
            <div className="p-6 bg-card rounded-lg border border-border">
              <h3 className="font-semibold text-lg mb-2">Variant Management</h3>
              <p className="text-sm text-muted-foreground">
                Support for multiple pack sizes and strengths with individual pricing
              </p>
            </div>
            <div className="p-6 bg-card rounded-lg border border-border">
              <h3 className="font-semibold text-lg mb-2">Easy Ordering</h3>
              <p className="text-sm text-muted-foreground">
                Streamlined cart and checkout process for quick bulk orders
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
