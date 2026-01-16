import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/Services/amplifyService";
import Navbar from "@/components/Navbar";

export default function ShopLogin() {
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
      console.log("Starting shop login for:", formData.email);
      const result = await authService.signIn(formData.email, formData.password);
      console.log("Sign in result:", result);

      if (!result.success) {
        throw new Error("Invalid credentials");
      }

      console.log("User type from sign in:", result.userType);
      if (result.userType !== "shop") {
        await authService.signOut();
        throw new Error("Invalid account type. Please use retail shop login.");
      }

      console.log("Getting shop profile for:", formData.email);
      const shopProfile = await authService.getShopProfile(formData.email);
      console.log("Shop profile result:", shopProfile);

      if (!shopProfile) {
        await authService.signOut();
        throw new Error("Shop profile not found");
      }

      localStorage.setItem("shopProfile", JSON.stringify(shopProfile));

      toast({
        title: "Login Successful",
        description: `Welcome back, ${shopProfile.shopName}!`,
      });

      navigate("/shop/dashboard");
    } catch (error: any) {
      console.error("Shop login error:", error);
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
                <Store className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Shop Login</CardTitle>
              <CardDescription>Login to browse and order medicines</CardDescription>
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

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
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
                    Don't have an account?{" "}
                    <Link to="/shop/register" className="text-primary hover:underline font-medium">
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
