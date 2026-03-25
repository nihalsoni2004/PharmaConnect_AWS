import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/Services/amplifyService";
import { uploadDocument } from "@/Services/storage";
import Navbar from "@/components/Navbar";

export default function AgencyRegister() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState("");
  const [email, setEmail] = useState("");
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    agencyName: "",
    ownerName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    gst: "",
    drugLicense: "",
    licenseValidity: "",
  });

  const [documentFiles, setDocumentFiles] = useState<{
    drugLicense: File | null;
    pharmacistCertificate: File | null;
    panCard: File | null;
  }>({
    drugLicense: null,
    pharmacistCertificate: null,
    panCard: null,
  });

  const [documentUrls, setDocumentUrls] = useState({
    drugLicenseUrl: "",
    pharmacistCertificateUrl: "",
    panCardUrl: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast({
          variant: "destructive",
          title: "Invalid File",
          description: "Please upload only PDF files",
        });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File Too Large",
          description: "File size should not exceed 5MB",
        });
        return;
      }
      setDocumentFiles({ ...documentFiles, [docType]: file });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Passwords do not match",
      });
      return;
    }

    if (formData.password.length < 8) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Password must be at least 8 characters",
      });
      return;
    }

    // Validate required fields
    const requiredFields = [
      formData.agencyName,
      formData.ownerName,
      formData.email,
      formData.phone,
      formData.address,
      formData.city,
      formData.state,
      formData.pincode,
      formData.gst,
      formData.drugLicense,
      formData.licenseValidity,
    ];
    if (requiredFields.some((f) => !f || `${f}`.trim() === "")) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill all required fields before submitting",
      });
      return;
    }

    // Basic phone validation
    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      toast({
        variant: "destructive",
        title: "Invalid Phone",
        description: "Enter a valid phone number",
      });
      return;
    }

    if (!documentFiles.drugLicense || !documentFiles.pharmacistCertificate || !documentFiles.panCard) {
      toast({
        variant: "destructive",
        title: "Missing Documents",
        description: "Please upload all required documents (Drug License, Pharmacist Certificate, PAN Card)",
      });
      return;
    }

    setLoading(true);

    try {
      // Step 1: Register user (sign up only, no document upload yet)
      console.log('Step 1: Registering user...');
      const result = await authService.registerAgency({
        email: formData.email,
        password: formData.password,
        agencyName: formData.agencyName,
        ownerName: formData.ownerName,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        gst: formData.gst,
        drugLicense: formData.drugLicense,
        licenseValidity: formData.licenseValidity,
        drugLicenseUrl: '',
        pharmacistCertificateUrl: '',
        panCardUrl: '',
      });

      if (result.needsConfirmation) {
        setEmail(formData.email);
        setShowConfirmation(true);
        toast({
          title: "Verification Code Sent",
          description: "Please check your email for the verification code",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An error occurred during registration",
      });
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const handleConfirmSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setUploading(true);

    try {
      console.log('Step 1: Confirming sign up for:', email);
      // First confirm the signup
      await authService.confirmSignUp(email, confirmationCode);
      console.log('✅ Step 1 complete: User confirmed');

      console.log('Step 2: Signing in user:', formData.email);
      // Sign in the user after confirmation to get authenticated session
      const signInResult = await authService.signIn(formData.email, formData.password);
      console.log('✅ Step 2 complete: User signed in', signInResult);

      console.log('Step 3: Uploading documents...');
      toast({
        title: "Uploading Documents",
        description: "Please wait while we upload your documents...",
      });

      const [drugLicenseUrl, pharmacistCertificateUrl, panCardUrl] = await Promise.all([
        uploadDocument(documentFiles.drugLicense, "agency-documents"),
        uploadDocument(documentFiles.pharmacistCertificate, "agency-documents"),
        uploadDocument(documentFiles.panCard, "agency-documents"),
      ]);
      console.log('✅ Step 3 complete: Documents uploaded');

      setUploading(false);

      // Format the data for profile creation
      const profileData = {
        agencyName: formData.agencyName,
        ownerName: formData.ownerName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        gst: formData.gst,
        drugLicense: formData.drugLicense,
        licenseValidity: formData.licenseValidity,
        drugLicenseUrl,
        pharmacistCertificateUrl,
        panCardUrl,
      };

      console.log('Step 4: Creating agency profile with data:', profileData);

      // Create agency profile in DynamoDB
      const profile = await authService.createAgencyProfile(profileData);

      console.log('✅ Step 4 complete: Agency profile created:', profile);

      toast({
        title: "Success!",
        description: "Your account has been created and is pending verification by admin. You'll be able to login once approved.",
      });

      // Sign out before redirecting to login
      await authService.signOut();

      // Redirect to login
      navigate("/agency/login");
    } catch (error: any) {
      console.error('❌ Verification or profile creation failed:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        errors: error.errors,
        stack: error.stack
      });
      
      // Extract more detailed error message from GraphQL errors
      let errorMessage = error.message || "Failed to complete registration";
      
      if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
        errorMessage = error.errors[0].message || errorMessage;
      }
      
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  if (showConfirmation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Verify Your Email</CardTitle>
            <CardDescription>
              Enter the verification code sent to {email}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleConfirmSignUp} className="space-y-4">
              <div>
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  type="text"
                  value={confirmationCode}
                  onChange={(e) => setConfirmationCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Verifying..." : "Verify Email"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary via-background to-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Medical Agency Registration</CardTitle>
              <CardDescription>Create your agency account to start listing medicines</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="agencyName">Agency Name *</Label>
                    <Input
                      id="agencyName"
                      name="agencyName"
                      value={formData.agencyName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ownerName">Owner / Contact Person *</Label>
                    <Input
                      id="ownerName"
                      name="ownerName"
                      value={formData.ownerName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email ID *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="10-digit number"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode *</Label>
                    <Input
                      id="pincode"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gst">GST Number *</Label>
                    <Input
                      id="gst"
                      name="gst"
                      value={formData.gst}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="drugLicense">Drug License Number *</Label>
                    <Input
                      id="drugLicense"
                      name="drugLicense"
                      value={formData.drugLicense}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="licenseValidity">License Validity Date *</Label>
                  <Input
                    id="licenseValidity"
                    name="licenseValidity"
                    type="date"
                    value={formData.licenseValidity}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Document Upload Section */}
                <div className="border-t pt-4 mt-4">
                  <h3 className="text-lg font-semibold mb-4">Upload Documents (PDF only, max 5MB each)</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="drugLicenseFile" className="flex items-center gap-2">
                        <FileUp className="w-4 h-4" />
                        Drug License Certificate * (PDF)
                      </Label>
                      <Input
                        id="drugLicenseFile"
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => handleFileChange(e, "drugLicense")}
                        required
                        className="mt-1"
                      />
                      {documentFiles.drugLicense && (
                        <p className="text-sm text-green-600 mt-1">✓ {documentFiles.drugLicense.name}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="pharmacistCertificateFile" className="flex items-center gap-2">
                        <FileUp className="w-4 h-4" />
                        Pharmacist Certificate * (PDF)
                      </Label>
                      <Input
                        id="pharmacistCertificateFile"
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => handleFileChange(e, "pharmacistCertificate")}
                        required
                        className="mt-1"
                      />
                      {documentFiles.pharmacistCertificate && (
                        <p className="text-sm text-green-600 mt-1">✓ {documentFiles.pharmacistCertificate.name}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="panCardFile" className="flex items-center gap-2">
                        <FileUp className="w-4 h-4" />
                        PAN Card * (PDF)
                      </Label>
                      <Input
                        id="panCardFile"
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => handleFileChange(e, "panCard")}
                        required
                        className="mt-1"
                      />
                      {documentFiles.panCard && (
                        <p className="text-sm text-green-600 mt-1">✓ {documentFiles.panCard.name}</p>
                      )}
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading || uploading}>
                  {uploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading Documents...
                    </>
                  ) : loading ? (
                    "Registering..."
                  ) : (
                    "Register Agency"
                  )}
                </Button>

                <div className="mt-6 text-center text-sm">
                  <p className="text-muted-foreground">
                    Already have an account?{' '}
                    <Link to="/agency/login" className="text-primary hover:underline font-medium">
                      Login here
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