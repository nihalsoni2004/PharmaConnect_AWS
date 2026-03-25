import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Building2, Store, Edit, Trash2, Check, X, Package, ChevronDown, ChevronUp, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { adminService } from "@/Services/amplifyService";
import { medicineService } from "@/Services/amplifyService";
import { getPublicUrl, deletePublicFile } from "@/Services/storage";
import Navbar from "@/components/Navbar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [shops, setShops] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [expandedAgency, setExpandedAgency] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; type: 'agency' | 'shop' | 'medicine' | null; id: string; name: string }>({
    open: false,
    type: null,
    id: '',
    name: '',
  });

  useEffect(() => {
    const adminEmail = localStorage.getItem('adminEmail');
    if (!adminEmail) {
      navigate('/admin/login');
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [agenciesData, shopsData, medicinesData] = await Promise.all([
        adminService.getAllAgenciesAdmin(),
        adminService.getAllShops(),
        medicineService.getAllMedicines(),
      ]);

      // Count medicines per agency
      const medicinesByAgency = medicinesData.reduce((acc: any, m: any) => {
        acc[m.agencyId] = (acc[m.agencyId] || []).concat(m);
        return acc;
      }, {});

      const agenciesWithMedicines = agenciesData.map((a: any) => ({
        ...a,
        medicineCount: medicinesByAgency[a.id]?.length || 0,
        medicines: medicinesByAgency[a.id] || [],
      }));

      setAgencies(agenciesWithMedicines);
      setShops(shopsData);
      setMedicines(medicinesData);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to load data",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (type: 'agency' | 'shop', id: string) => {
    try {
      const adminEmail = localStorage.getItem('adminEmail') || 'admin';
      if (type === 'agency') {
        await adminService.verifyAgency(id, adminEmail);
      } else {
        await adminService.verifyShop(id, adminEmail);
      }
      toast({
        title: "Success",
        description: `${type === 'agency' ? 'Agency' : 'Shop'} verified successfully`,
      });
      fetchData();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to verify",
      });
    }
  };

  const handleReject = async (type: 'agency' | 'shop', id: string) => {
    try {
      if (type === 'agency') {
        await adminService.rejectAgency(id);
      } else {
        await adminService.rejectShop(id);
      }
      toast({
        title: "Success",
        description: `${type === 'agency' ? 'Agency' : 'Shop'} rejected`,
      });
      fetchData();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to reject",
      });
    }
  };

  const handleDelete = async () => {
    try {
      if (deleteDialog.type === 'agency') {
        // Find the agency to get document URLs and email
        const agency = agencies.find(a => a.id === deleteDialog.id);
        if (agency) {
          // Delete all medicines under this agency
          const agencyMedicines = medicines.filter(m => m.agencyId === deleteDialog.id);
          for (const medicine of agencyMedicines) {
            try {
              // Delete medicine image from S3 if exists
              if (medicine.imageUrl) {
                try {
                  await deletePublicFile(medicine.imageUrl);
                } catch (err) {
                  console.error(`Failed to delete medicine image:`, err);
                }
              }
              // Delete medicine record
              await medicineService.deleteMedicine(medicine.id);
            } catch (err) {
              console.error(`Failed to delete medicine ${medicine.id}:`, err);
            }
          }
          
          // Delete documents from S3
          const documentFields = ['drugLicenseUrl', 'gstCertificateUrl', 'addressProofUrl', 'cancelledChequeUrl'];
          for (const field of documentFields) {
            if (agency[field]) {
              try {
                await deletePublicFile(agency[field]);
              } catch (err) {
                console.error(`Failed to delete ${field}:`, err);
              }
            }
          }
        }
        // Delete from DynamoDB and RDS (orders, cart items)
        await adminService.deleteAgency(deleteDialog.id);
      } else if (deleteDialog.type === 'shop') {
        // Find the shop to get document URLs and email
        const shop = shops.find(s => s.id === deleteDialog.id);
        if (shop) {
          // Delete documents from S3
          const documentFields = ['drugLicenseUrl', 'gstCertificateUrl', 'addressProofUrl', 'cancelledChequeUrl'];
          for (const field of documentFields) {
            if (shop[field]) {
              try {
                await deletePublicFile(shop[field]);
              } catch (err) {
                console.error(`Failed to delete ${field}:`, err);
              }
            }
          }
        }
        // Delete from DynamoDB and RDS (orders, cart)
        await adminService.deleteShop(deleteDialog.id);
      } else if (deleteDialog.type === 'medicine') {
        // Find medicine to get image URL
        const medicine = medicines.find(m => m.id === deleteDialog.id);
        if (medicine && medicine.imageUrl) {
          try {
            await deletePublicFile(medicine.imageUrl);
          } catch (err) {
            console.error(`Failed to delete medicine image:`, err);
          }
        }
        await medicineService.deleteMedicine(deleteDialog.id);
      }
      
      toast({
        title: "Deleted",
        description: `${deleteDialog.type} and all related data deleted successfully`,
      });
      setDeleteDialog({ open: false, type: null, id: '', name: '' });
      fetchData();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete",
      });
    }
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500">Approved</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500">Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('adminEmail');
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Agencies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agencies.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Shops</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{shops.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {agencies.filter(a => a.verificationStatus === 'pending').length + 
                 shops.filter(s => s.verificationStatus === 'pending').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Medicines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{medicines.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Agencies Table */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Agencies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Medicines</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agencies.map((agency) => (
                  <React.Fragment key={agency.id}>
                    <TableRow>
                      <TableCell className="font-medium">{agency.agencyName}</TableCell>
                      <TableCell>{agency.ownerName}</TableCell>
                      <TableCell>{agency.email}</TableCell>
                      <TableCell>{agency.city}</TableCell>
                      <TableCell>{getStatusBadge(agency.verificationStatus || 'pending')}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{agency.medicineCount}</span>
                          {agency.medicineCount > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setExpandedAgency(expandedAgency === agency.id ? null : agency.id)}
                            >
                              {expandedAgency === agency.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {agency.drugLicenseUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDocument(agency.drugLicenseUrl)}
                              title="Drug License"
                            >
                              <FileText className="w-4 h-4" />
                            </Button>
                          )}
                          {agency.pharmacistCertificateUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDocument(agency.pharmacistCertificateUrl)}
                              title="Pharmacist Certificate"
                            >
                              <FileText className="w-4 h-4" />
                            </Button>
                          )}
                          {agency.panCardUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDocument(agency.panCardUrl)}
                              title="PAN Card"
                            >
                              <FileText className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {agency.verificationStatus === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleVerify('agency', agency.id)}
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject('agency', agency.id)}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteDialog({ open: true, type: 'agency', id: agency.id, name: agency.agencyName })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                    {expandedAgency === agency.id && agency.medicines.length > 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="bg-muted/50">
                          <div className="p-4">
                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                              <Package className="w-4 h-4" />
                              Medicines ({agency.medicineCount})
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {agency.medicines.map((medicine: any) => (
                                <div key={medicine.id} className="flex justify-between items-center p-2 bg-background rounded border">
                                  <div>
                                    <p className="font-medium">{medicine.medicineName}</p>
                                    <p className="text-sm text-muted-foreground">{medicine.brandName}</p>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setDeleteDialog({ open: true, type: 'medicine', id: medicine.id, name: medicine.medicineName })}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Shops Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="w-5 h-5" />
              Shops
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shops.map((shop) => (
                  <TableRow key={shop.id}>
                    <TableCell className="font-medium">{shop.shopName}</TableCell>
                    <TableCell>{shop.ownerName}</TableCell>
                    <TableCell>{shop.email}</TableCell>
                    <TableCell>{shop.city}</TableCell>
                    <TableCell>{getStatusBadge(shop.verificationStatus || 'pending')}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {shop.drugLicenseUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDocument(shop.drugLicenseUrl)}
                            title="Drug License"
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                        )}
                        {shop.pharmacistCertificateUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDocument(shop.pharmacistCertificateUrl)}
                            title="Pharmacist Certificate"
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                        )}
                        {shop.panCardUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDocument(shop.panCardUrl)}
                            title="PAN Card"
                          >
                            <FileText className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {shop.verificationStatus === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleVerify('shop', shop.id)}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject('shop', shop.id)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDeleteDialog({ open: true, type: 'shop', id: shop.id, name: shop.shopName })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {deleteDialog.type} "{deleteDialog.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
