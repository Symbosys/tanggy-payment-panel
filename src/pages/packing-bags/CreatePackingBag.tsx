import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreatePackingProduct } from "../../api/hooks/packing_items/product.hook";
import { toast } from "sonner";
import { ArrowLeft, Package, Loader2 } from "lucide-react";

const CreatePackingBag = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dimensions: "",
    material: "PLASTIC" as "PLASTIC" | "PAPER" | "CLOTH" | "BIODEGRADABLE",
    price: "",
    quantityPerPack: "1",
    minOrderQty: "1",
    stockQuantity: "0",
    isActive: true,
  });
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const { mutate: createProduct, isPending: isLoading } = useCreatePackingProduct();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = new FormData();
    payload.append("title", formData.title);
    if (formData.description) payload.append("description", formData.description);
    if (formData.dimensions) payload.append("dimensions", formData.dimensions);
    payload.append("material", formData.material);
    payload.append("price", formData.price);
    payload.append("quantityPerPack", formData.quantityPerPack);
    payload.append("minOrderQty", formData.minOrderQty);
    payload.append("stockQuantity", formData.stockQuantity);
    payload.append("isActive", String(formData.isActive));

    if (file) {
      payload.append("image", file);
    }

    createProduct(payload, {
      onSuccess: () => {
        navigate("/packing-bags/products");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/packing-bags/products")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Create Packing Bag Product</h1>
            <p className="text-muted-foreground mt-1">Add new packaging material for vendors</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Product Name *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Medium Carry Bag"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Durable carry bag for groceries"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dimensions">Bag Dimensions</Label>
                <Input
                  id="dimensions"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="30cm x 40cm x 10cm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="material">Material Type *</Label>
                <Select
                  value={formData.material}
                  onValueChange={(value: any) => setFormData({ ...formData, material: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLASTIC">Plastic</SelectItem>
                    <SelectItem value="PAPER">Paper</SelectItem>
                    <SelectItem value="CLOTH">Cloth</SelectItem>
                    <SelectItem value="BIODEGRADABLE">Biodegradable</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Image Upload</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0] || null;
                    setFile(selectedFile);
                    if (selectedFile) {
                      setPreviewUrl(URL.createObjectURL(selectedFile));
                    } else {
                      setPreviewUrl("");
                    }
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Vendor Price (₹) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantityPerPack">Qty Per Pack *</Label>
                  <Input
                    id="quantityPerPack"
                    type="number"
                    min="1"
                    value={formData.quantityPerPack}
                    onChange={(e) => setFormData({ ...formData, quantityPerPack: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="minOrderQty">Min Order Qty *</Label>
                  <Input
                    id="minOrderQty"
                    type="number"
                    min="1"
                    value={formData.minOrderQty}
                    onChange={(e) => setFormData({ ...formData, minOrderQty: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stockQuantity">Stock Available *</Label>
                <Input
                  id="stockQuantity"
                  type="number"
                  min="0"
                  value={formData.stockQuantity}
                  onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                  required
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <Label htmlFor="isActive">Is Active</Label>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</> : "Save Product"}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("/packing-bags/products")}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg p-6 space-y-4">
              <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                {previewUrl ? (
                  <img src={previewUrl} alt={formData.title} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <Package className="h-24 w-24 text-muted-foreground" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-lg">{formData.title || "Product Name"}</h3>
                <p className="text-sm text-muted-foreground mt-1">{formData.description || "Product description"}</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Material:</span>
                  <span className="font-medium">{formData.material}</span>
                </div>
                {formData.dimensions && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dimensions:</span>
                    <span className="font-medium">{formData.dimensions}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price:</span>
                  <span className="font-semibold text-primary">₹{formData.price || "0.00"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Qty Per Pack:</span>
                  <span className="font-medium">{formData.quantityPerPack}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Min Qty:</span>
                  <span className="font-medium">{formData.minOrderQty}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreatePackingBag;