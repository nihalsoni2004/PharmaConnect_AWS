import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/Services/amplifyService";
import Navbar from "@/components/Navbar";

export default function AgencyLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await authService.signIn(formData.email, formData.password);
      
      if (result.success) {
        // First check if user has an agency profile (even if they're also superadmin)
        const agencyProfile = await authService.getAgencyProfile(formData.email);
        
        if (!agencyProfile) {
          // No agency profile - check the userType to give appropriate error
          if (result.userType === 'shop') {
            throw new Error('This account is registered as a shop. Please use shop login.');
          } else if (result.userType === 'superadmin') {
            throw new Error('This is an admin account. Please use admin login.');
          }
          throw new Error('Agency profile not found. Please register as an agency first.');
        }

        // Check verification status via API
        const verificationStatus = await authService.checkVerificationStatus('agency', formData.email);
        if (verificationStatus === 'pending') {
          await authService.signOut();
          throw new Error('Your account is pending verification. Please wait for admin approval.');
        }
        if (verificationStatus === 'rejected') {
          await authService.signOut();
          throw new Error('Your account has been rejected. Please contact support.');
        }

        // Store agency profile in local storage or context if needed
        localStorage.setItem('agencyProfile', JSON.stringify(agencyProfile));

        toast({
          title: "Login Successful",
          description: `Welcome back, ${agencyProfile.agencyName}!`,
        });

        navigate("/agency/dashboard");
      } else {
        // Check if signIn returned a specific message (verification status)
        if (result.message) {
          throw new Error(result.message);
        }
        throw new Error('Invalid account. Please check your credentials or register first.');
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "An error occurred during login",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-background to-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Agency Login</CardTitle>
              <CardDescription>
                Login to manage your medicine inventory
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>

                <div className="mt-6 text-center text-sm">
                  <p className="text-muted-foreground">
                    Don't have an account?{' '}
                    <Link 
                      to="/agency/register" 
                      className="text-primary hover:underline font-medium"
                    >
                      Register here
                    </Link>
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
