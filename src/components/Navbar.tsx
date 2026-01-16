import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ShoppingCart, LogOut, Package, Home, Plus, ClipboardList, History } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Badge } from '@/components/ui/badge';

interface NavbarProps {
  userType?: 'agency' | 'shop' | null;
  onLogout?: () => void;
}

const Navbar = ({ userType = null, onLogout }: NavbarProps) => {
  const navigate = useNavigate();
  const { cartItems } = useCart();

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate('/');
  };

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">PharmaConnect</h1>
              <p className="text-[10px] text-muted-foreground leading-tight">
                Connecting Care, Beyond Boundaries
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {!userType && (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/">
                    <Home className="w-4 h-4 mr-2" />
                    Home
                  </Link>
                </Button>
              </>
            )}

            {userType === 'agency' && (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/agency/dashboard">
                    <Home className="w-4 h-4 mr-2" />
                    Dashboard
                  </Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/agency/add-medicine">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Medicine
                  </Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/agency/orders">
                    <ClipboardList className="w-4 h-4 mr-2" />
                    Orders
                  </Link>
                </Button>
              </>
            )}

            {userType === 'shop' && (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/shop/dashboard">
                    <Home className="w-4 h-4 mr-2" />
                    Dashboard
                  </Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/shop/orders">
                    <History className="w-4 h-4 mr-2" />
                    My Orders
                  </Link>
                </Button>
                <Button variant="ghost" className="relative" asChild>
                  <Link to="/shop/cart">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Cart
                    {cartItems.length > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                        {cartItems.length}
                      </Badge>
                    )}
                  </Link>
                </Button>
              </>
            )}

            {userType && (
              <Button variant="destructive" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
