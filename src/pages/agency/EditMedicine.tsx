import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import { useToast } from "@/hooks/use-toast";
import { medicineService } from "@/Services/amplifyService";
import { uploadData } from 'aws-amplify/storage';
import { Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Plus, X } from 'lucide-react';
import { UploadDataOutput } from '@aws-amplify/storage';
import { getPublicUrl } from "@/Services/storage";
import { deletePublicFile } from "@/Services/storage";

// CORRECTED: Define the local Variant type to match the new requirement.
// The 'id' is only for React key management and is not part of the database model.
type Variant = {
  id: string;
  packSize: string;
  mrp: string;
  sellingPrice: string;
};

const EditMedicine = () => {
  const { id: medicineId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [variants, setVariants] = useState<Variant[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [existingImageKey, setExistingImageKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // CORRECTED: Add packSize to the form data state
  const [formData, setFormData] = useState({
    medicineName: "",
    brandName: "",
    packSize: "", // ADDED
    mrp: "",
    sellingPrice: "",
    quantity: "",
    moq: "",
    expiryDate: "",
  });

  // Fetch data on component mount
  useEffect(() => {
    const fetchMedicineData = async () => {
      if (!medicineId) return;
      try {
        const data = await medicineService.getMedicineById(medicineId);

        // store raw key for later deletion
        setExistingImageKey(data.imageUrl || null);

        setFormData({
          medicineName: data.medicineName,
          brandName: data.brandName,
          packSize: data.packSize,
          mrp: String(data.mrp),
          sellingPrice: String(data.sellingPrice),
          quantity: String(data.quantity),
          moq: String(data.moq),
          expiryDate: data.expiryDate.split('T')[0],
        });

        if (data.imageUrl) {
          const fullImageUrl = await getPublicUrl(data.imageUrl);
          setExistingImageUrl(fullImageUrl);
        }

        if (data.variants && data.variants.length > 0) {
          setVariants(data.variants.map((v: any) => ({
            id: crypto.randomUUID(),
            packSize: v.packSize,
            mrp: String(v.mrp),
            sellingPrice: String(v.sellingPrice),
          })));
        }
      } catch (error) {
        console.error('Error fetching medicine:', error);
        toast({ variant: "destructive", title: "Error", description: "Failed to fetch medicine data." });
        navigate("/agency/dashboard");
      } finally {
        setInitialLoading(false);
      }
    };
    fetchMedicineData();
  }, [medicineId, navigate, toast]);

  // All handlers are the same as AddMedicine
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) setExistingImageUrl(null);
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // CORRECTED: addVariant to create a simplified variant object
  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      { id: crypto.randomUUID(), packSize: "", mrp: "", sellingPrice: "" },
    ]);
  };

  const removeVariant = (id: string) => setVariants((prev) => prev.filter((v) => v.id !== id));
  
  // CORRECTED: updateVariant to use the simplified Variant type
  const updateVariant = (id: string, field: keyof Variant, value: string) => {
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)));
  };

  // MODIFIED: handleSubmit for UPDATE logic
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let newImageUrl: string | undefined;
      if (imageFile) {
        const fileName = `medicines/${crypto.randomUUID()}-${imageFile.name}`;
        const result = await uploadData({
          key: fileName,
          data: imageFile,
          options: {
            accessLevel: 'guest',
            contentType: imageFile.type
          }
        }).result;
        newImageUrl = result.key;
      }

      const preparedVariants = variants.map(({ packSize, mrp, sellingPrice }) => ({
        packSize,
        mrp: parseFloat(mrp),
        sellingPrice: parseFloat(sellingPrice),
      }));

      await medicineService.updateMedicine(medicineId!, {
        medicineName: formData.medicineName,
        brandName: formData.brandName,
        packSize: formData.packSize,
        mrp: parseFloat(formData.mrp),
        sellingPrice: parseFloat(formData.sellingPrice),
        quantity: parseInt(formData.quantity),
        moq: parseInt(formData.moq),
        expiryDate: formData.expiryDate,
        variants: preparedVariants,
        ...(newImageUrl && { imageUrl: newImageUrl }),
      });

      // After successful update, if a new image was uploaded, delete the old one
      if (newImageUrl && existingImageKey && existingImageKey !== newImageUrl) {
        try {
          await deletePublicFile(existingImageKey);
        } catch (delErr) {
          console.warn("Old image cleanup failed (will ignore):", delErr);
        }
      }

      toast({ title: "Success", description: "Medicine updated successfully" });
      navigate("/agency/dashboard");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update medicine" });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  // RETURN statement is copied from AddMedicine.tsx, with minor text changes
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar userType="agency" />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            {/* MODIFIED: Title */}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Medicine</h1>
            <p className="text-gray-600">Update the form below to edit the medicine in your inventory</p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card className="shadow-xl border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                <CardTitle className="text-2xl">Medicine Information</CardTitle>
                <CardDescription className="text-blue-100">
                  Modify the details and variants for the medicine
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-6 space-y-8">
                {/* MODIFIED: Image Upload Section to show existing image */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                    <h3 className="text-lg font-semibold text-gray-900">Medicine Image</h3>
                  </div>
                  
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors duration-200 bg-white">
                    <input id="image-upload" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
                      {imageFile ? (
                        <div className="space-y-2">
                          <img src={URL.createObjectURL(imageFile)} alt="New Preview" className="h-24 w-24 object-cover rounded-md mx-auto" />
                          <p className="text-sm text-gray-600">New image selected</p>
                        </div>
                      ) : existingImageUrl ? (
                         <div className="space-y-2">
                          <img src={existingImageUrl} alt="Current" className="h-24 w-24 object-cover rounded-md mx-auto" />
                          <p className="text-sm text-gray-600">Click to change image</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                          </div>
                          <p className="text-sm text-gray-600">Click to upload medicine photo</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Basic Information - Copy from AddMedicine.tsx */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="medicineName">Medicine Name</Label>
                    <Input
                      id="medicineName"
                      name="medicineName"
                      value={formData.medicineName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brandName">Brand Name</Label>
                    <Input
                      id="brandName"
                      name="brandName"
                      value={formData.brandName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* CORRECTED: Main Pack Size - New field */}
                <div className="space-y-2">
                  <Label htmlFor="packSize">Main Pack Size</Label>
                  <Input
                    id="packSize"
                    name="packSize"
                    value={formData.packSize}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Pricing and Stock - Copy from AddMedicine.tsx */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mrp">MRP</Label>
                    <Input
                      id="mrp"
                      name="mrp"
                      type="number"
                      value={formData.mrp}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sellingPrice">Selling Price</Label>
                    <Input
                      id="sellingPrice"
                      name="sellingPrice"
                      type="number"
                      value={formData.sellingPrice}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      name="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="moq">Minimum Order Quantity</Label>
                    <Input
                      id="moq"
                      name="moq"
                      type="number"
                      value={formData.moq}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Expiry Date - Copy from AddMedicine.tsx */}
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    name="expiryDate"
                    type="date"
                    value={formData.expiryDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Variants Section - Copy from AddMedicine.tsx */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <Label>Variants</Label>
                    <Button type="button" variant="outline" onClick={addVariant}>
                      <Plus className="w-4 h-4 mr-2" /> Add Variant
                    </Button>
                  </div>

                  {variants.map((variant, index) => (
                    <Card key={variant.id} className="p-4">
                      <div className="flex justify-between items-start mb-4">
                        <Label>Variant {index + 1}</Label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVariant(variant.id)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Variant fields - updated to match the new Variant type */}
                        <div className="space-y-2">
                          <Label>Variant Pack Size</Label>
                          <Input
                            value={variant.packSize}
                            onChange={(e) => updateVariant(variant.id, 'packSize', e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>MRP</Label>
                          <Input
                            type="number"
                            value={variant.mrp}
                            onChange={(e) => updateVariant(variant.id, 'mrp', e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Selling Price</Label>
                          <Input
                            type="number"
                            value={variant.sellingPrice}
                            onChange={(e) => updateVariant(variant.id, 'sellingPrice', e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
              
              <CardFooter className="bg-gray-50 rounded-b-lg px-6 py-4 border-t">
                <div className="flex gap-4 w-full">
                  <Button type="button" variant="outline" className="flex-1 h-12" onClick={() => navigate("/agency/dashboard")}>Cancel</Button>
                  <Button type="submit" className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
                    {/* MODIFIED: Button Text */}
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditMedicine;