import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Edit2, Save, X, FileText, Upload, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { adminService, authService } from "@/Services/amplifyService";
import { getPublicUrl, uploadDocument } from "@/Services/storage";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";

export default function AgencyProfile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  
  // File input refs
  const drugLicenseRef = useRef<HTMLInputElement>(null);
  const pharmacistCertRef = useRef<HTMLInputElement>(null);
  const panCardRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadProfile = async () => {
      const profileData = localStorage.getItem('agencyProfile');
      if (!profileData) {
        navigate('/agency/login');
        return;
      }
      const parsed = JSON.parse(profileData);
      
      // Fetch latest data from API to get document URLs
      try {
        const status = await adminService.getVerificationStatus('agency', parsed.email);
        if (status) {
          parsed.verificationStatus = status.verificationStatus;
          parsed.drugLicenseUrl = status.drugLicenseUrl || parsed.drugLicenseUrl;
          parsed.pharmacistCertificateUrl = status.pharmacistCertificateUrl || parsed.pharmacistCertificateUrl;
          parsed.panCardUrl = status.panCardUrl || parsed.panCardUrl;
        }
      } catch (e) {
        console.log('Could not fetch verification status');
      }
      
      setProfile(parsed);
      setFormData(parsed);
    };
    loadProfile();
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await adminService.updateAgency(profile.id, {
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
      });

      localStorage.setItem('agencyProfile', JSON.stringify(formData));
      setProfile(formData);
      setEditing(false);
      
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update profile",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setEditing(false);
  };

  const handleViewDocument = async (url: string) => {
    try {
      const fullUrl = await getPublicUrl(url);
      window.open(fullUrl, '_blank');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load document",
      });
    }
  };

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(docType);
    try {
      // Upload file to S3 in agency-documents folder
      const key = await uploadDocument(file, 'agency-documents');
      
      // Update the profile in DynamoDB
      const docUrls: any = {};
      if (docType === 'drugLicense') docUrls.drugLicenseUrl = key;
      if (docType === 'pharmacistCertificate') docUrls.pharmacistCertificateUrl = key;
      if (docType === 'panCard') docUrls.panCardUrl = key;
      
      await adminService.updateDocumentUrls('agency', profile.id, docUrls);
      
      // Update local state
      const urlKey = docType === 'drugLicense' ? 'drugLicenseUrl' : 
                     docType === 'pharmacistCertificate' ? 'pharmacistCertificateUrl' : 'panCardUrl';
      const updatedProfile = { ...profile, [urlKey]: key };
      setProfile(updatedProfile);
      setFormData(updatedProfile);
      localStorage.setItem('agencyProfile', JSON.stringify(updatedProfile));
      
      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to upload document",
      });
    } finally {
      setUploadingDoc(null);
      // Reset file input
      e.target.value = '';
    }
  };

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Building2 className="w-6 h-6 text-primary" />
                <CardTitle>Agency Profile</CardTitle>
              </div>
              {!editing ? (
                <Button onClick={() => setEditing(true)}>
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={loading}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="agencyName">Agency Name</Label>
                {editing ? (
                  <Input
                    id="agencyName"
                    name="agencyName"
                    value={formData.agencyName}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.agencyName}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="ownerName">Owner Name</Label>
                {editing ? (
                  <Input
                    id="ownerName"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.ownerName}</p>
                )}
              </div>

              <div>
                <Label>Email</Label>
                <p className="mt-1 text-sm text-muted-foreground">{profile.email}</p>
              </div>

              <div>
                <Label htmlFor="phone">Phone</Label>
                {editing ? (
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.phone}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              {editing ? (
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              ) : (
                <p className="mt-1 text-sm">{profile.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                {editing ? (
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.city}</p>
                )}
              </div>

              <div>
                <Label htmlFor="state">State</Label>
                {editing ? (
                  <Input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.state}</p>
                )}
              </div>

              <div>
                <Label htmlFor="pincode">Pincode</Label>
                {editing ? (
                  <Input
                    id="pincode"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.pincode}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="gst">GST Number</Label>
                {editing ? (
                  <Input
                    id="gst"
                    name="gst"
                    value={formData.gst}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.gst}</p>
                )}
              </div>

              <div>
                <Label htmlFor="drugLicense">Drug License Number</Label>
                {editing ? (
                  <Input
                    id="drugLicense"
                    name="drugLicense"
                    value={formData.drugLicense}
                    onChange={handleChange}
                  />
                ) : (
                  <p className="mt-1 text-sm">{profile.drugLicense}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="licenseValidity">License Validity</Label>
              {editing ? (
                <Input
                  id="licenseValidity"
                  name="licenseValidity"
                  type="date"
                  value={formData.licenseValidity}
                  onChange={handleChange}
                />
              ) : (
                <p className="mt-1 text-sm">{profile.licenseValidity}</p>
              )}
            </div>

            {/* Documents Section */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Verification Documents</h3>
              
              {/* Verification Status */}
              <div className="mb-4">
                <Label>Verification Status</Label>
                <div className="mt-1">
                  {profile.verificationStatus === 'approved' && (
                    <Badge className="bg-green-500">Approved</Badge>
                  )}
                  {profile.verificationStatus === 'pending' && (
                    <Badge className="bg-yellow-500">Pending</Badge>
                  )}
                  {profile.verificationStatus === 'rejected' && (
                    <Badge className="bg-red-500">Rejected</Badge>
                  )}
                  {!profile.verificationStatus && (
                    <Badge className="bg-gray-500">Not Set</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Drug License */}
                <div className="border rounded-lg p-4">
                  <Label className="mb-2 block">Drug License</Label>
                  {profile.drugLicenseUrl ? (
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDocument(profile.drugLicenseUrl)}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        View Document
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => drugLicenseRef.current?.click()}
                        disabled={uploadingDoc === 'drugLicense'}
                      >
                        {uploadingDoc === 'drugLicense' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Replace
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => drugLicenseRef.current?.click()}
                      disabled={uploadingDoc === 'drugLicense'}
                    >
                      {uploadingDoc === 'drugLicense' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      Upload
                    </Button>
                  )}
                  <input
                    ref={drugLicenseRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleDocumentUpload(e, 'drugLicense')}
                  />
                </div>

                {/* Pharmacist Certificate */}
                <div className="border rounded-lg p-4">
                  <Label className="mb-2 block">Pharmacist Certificate</Label>
                  {profile.pharmacistCertificateUrl ? (
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDocument(profile.pharmacistCertificateUrl)}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        View Document
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => pharmacistCertRef.current?.click()}
                        disabled={uploadingDoc === 'pharmacistCertificate'}
                      >
                        {uploadingDoc === 'pharmacistCertificate' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Replace
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => pharmacistCertRef.current?.click()}
                      disabled={uploadingDoc === 'pharmacistCertificate'}
                    >
                      {uploadingDoc === 'pharmacistCertificate' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      Upload
                    </Button>
                  )}
                  <input
                    ref={pharmacistCertRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleDocumentUpload(e, 'pharmacistCertificate')}
                  />
                </div>

                {/* PAN Card */}
                <div className="border rounded-lg p-4">
                  <Label className="mb-2 block">PAN Card</Label>
                  {profile.panCardUrl ? (
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDocument(profile.panCardUrl)}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        View Document
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => panCardRef.current?.click()}
                        disabled={uploadingDoc === 'panCard'}
                      >
                        {uploadingDoc === 'panCard' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Replace
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => panCardRef.current?.click()}
                      disabled={uploadingDoc === 'panCard'}
                    >
                      {uploadingDoc === 'panCard' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      Upload
                    </Button>
                  )}
                  <input
                    ref={panCardRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleDocumentUpload(e, 'panCard')}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
