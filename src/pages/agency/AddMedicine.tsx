import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import { useToast } from "@/hooks/use-toast";
import { medicineService } from "@/Services/amplifyService";
import { uploadData } from 'aws-amplify/storage';
import { UploadDataOutput } from '@aws-amplify/storage';

type Variant = {
  id: string; // for local key management
  packSize: string;
  mrp: string;
  sellingPrice: string;
};

const AddMedicine = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [variants, setVariants] = useState<Variant[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      // CORRECTED new variant object
      { id: crypto.randomUUID(), packSize: "", mrp: "", sellingPrice: "" },
    ]);
  };

  const removeVariant = (id: string) => setVariants((prev) => prev.filter((v) => v.id !== id));

  const updateVariant = (id: string, field: keyof Variant, value: string) => {
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const agencyProfile = JSON.parse(localStorage.getItem('agencyProfile') || '{}');
      
      let imageUrl;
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
        imageUrl = result.key; // store only the key
      }

      // CORRECTED prepared variants
      const preparedVariants = variants.map(v => ({
        packSize: v.packSize,
        mrp: parseFloat(v.mrp),
        sellingPrice: parseFloat(v.sellingPrice)
      }));

      // CORRECTED payload for createMedicine
      await medicineService.createMedicine({
        medicineName: formData.medicineName,
        brandName: formData.brandName,
        packSize: formData.packSize, // ADDED
        mrp: parseFloat(formData.mrp),
        sellingPrice: parseFloat(formData.sellingPrice),
        quantity: parseInt(formData.quantity),
        moq: parseInt(formData.moq),
        expiryDate: formData.expiryDate,
        variants: preparedVariants,
        agencyId: agencyProfile.id,
        imageUrl,
      });
      
      toast({
        title: "Success",
        description: "Medicine added successfully",
      });

      navigate("/agency/dashboard");
    } catch (error: any) {
      console.error('Error adding medicine:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to add medicine",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar userType="agency" />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Medicine</h1>
            <p className="text-gray-600">Fill out the form below to add a new medicine to your inventory</p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card className="shadow-xl border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                <CardTitle className="text-2xl">Medicine Information</CardTitle>
                <CardDescription className="text-blue-100">
                  Provide basic details and variants for the medicine
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-6 space-y-8">
                {/* Image Upload Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                    <h3 className="text-lg font-semibold text-gray-900">Medicine Image</h3>
                  </div>
                  
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors duration-200 bg-white">
                    <input 
                      id="image-upload" 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange} 
                      className="hidden" 
                    />
                    <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
                      {imageFile ? (
                        <div className="space-y-2">
                          <img 
                            src={URL.createObjectURL(imageFile)} 
                            alt="Preview" 
                            className="h-24 w-24 object-cover rounded-md mx-auto"
                          />
                          <p className="text-sm text-gray-600">Click to change image</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                          </div>
                          <p className="text-sm text-gray-600">Click to upload medicine photo</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Basic Information Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                    <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                      <Input
                        id="medicineName"
                        name="medicineName"
                        value={formData.medicineName}
                        onChange={handleChange}
                        placeholder="Medicine Name"
                        className="h-12 pl-4"
                        required
                      />
                    </div>
                    
                    <div className="relative">
                      <Input
                        id="brandName"
                        name="brandName"
                        value={formData.brandName}
                        onChange={handleChange}
                        placeholder="Brand Name"
                        className="h-12 pl-4"
                      />
                    </div>

                    <div className="relative">
                      <Input
                        id="packSize"
                        name="packSize"
                        value={formData.packSize}
                        onChange={handleChange}
                        placeholder="Main Pack Size (e.g. 1x10)"
                        className="h-12 pl-4"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Input
                        id="mrp"
                        name="mrp"
                        type="number"
                        step="0.01"
                        value={formData.mrp}
                        onChange={handleChange}
                        placeholder="MRP (₹)"
                        className="h-12 pl-4"
                      />
                    </div>
                    
                    <div className="relative">
                      <Input
                        id="sellingPrice"
                        name="sellingPrice"
                        type="number"
                        step="0.01"
                        value={formData.sellingPrice}
                        onChange={handleChange}
                        placeholder="Selling Price (₹)"
                        className="h-12 pl-4"
                      />
                    </div>
                    
                    <div className="relative">
                      <Input
                        id="quantity"
                        name="quantity"
                        type="number"
                        value={formData.quantity}
                        onChange={handleChange}
                        placeholder="Quantity"
                        className="h-12 pl-4"
                      />
                    </div>
                    
                    <div className="relative">
                      <Input
                        id="moq"
                        name="moq"
                        type="number"
                        value={formData.moq}
                        onChange={handleChange}
                        placeholder="MOQ"
                        className="h-12 pl-4"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="expiryDate" className="text-sm font-medium text-gray-700">
                      ~  Expiry Date
                    </label>
                    <Input
                      id="expiryDate"
                      name="expiryDate"
                      type="date"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      className="h-12"
                    />
                  </div>
                </div>

                {/* Variants Section */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                      <h3 className="text-lg font-semibold text-gray-900">Variants</h3>
                    </div>
                    <Button 
                      type="button" 
                      onClick={addVariant}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Variant
                    </Button>
                  </div>
                  
                  {variants.length === 0 ? (
                    <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50">
                      <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-500">No variants added yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {variants.map((v, index) => (
                        <div key={v.id} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600">{index + 1}</span>
                              </div>
                              <h4 className="font-medium text-gray-900">Variant {index + 1}</h4>
                            </div>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => removeVariant(v.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              Remove
                            </Button>
                          </div>

                          {/* Simplified variant fields */}
                          <div className="grid grid-cols-3 gap-4">
                            <Input
                              value={v.packSize}
                              onChange={(e) => updateVariant(v.id, "packSize", e.target.value)}
                              placeholder="Variant Pack Size"
                              required
                            />
                            <Input
                              type="number"
                              value={v.mrp}
                              onChange={(e) => updateVariant(v.id, "mrp", e.target.value)}
                              placeholder="Variant MRP"
                              required
                            />
                            <Input
                              type="number"
                              value={v.sellingPrice}
                              onChange={(e) => updateVariant(v.id, "sellingPrice", e.target.value)}
                              placeholder="Variant Selling Price"
                              required
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
              
              <CardFooter className="bg-gray-50 rounded-b-lg px-6 py-4 border-t">
                <div className="flex gap-4 w-full">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1 h-12"
                    onClick={() => navigate("/agency/dashboard")}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Medicine
                      </>
                    )}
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

export default AddMedicine;