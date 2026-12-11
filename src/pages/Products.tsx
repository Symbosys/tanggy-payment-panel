import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, Loader2, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useGetAllProducts, useCreateProduct } from "@/api/hooks/products/product.hook";
import { useGetAllCategories } from "@/api/hooks/category/category.hook";
import { useGetAllSubCategories } from "@/api/hooks/sub_category/sub_category.hook";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const formatPrice = (val: any) => {
  if (val === null || val === undefined) return "0.00";
  if (typeof val === 'number') return val.toFixed(2);
  if (typeof val === 'string') return Number(val).toFixed(2);
  if (typeof val === 'object' && val.d) {
    const strVal = val.d.join('');
    return Number(strVal).toFixed(2);
  }
  return "0.00";
};

const formatText = (val: any) => {
  if (!val) return "";
  if (typeof val === 'object') {
    if (val.d) return val.d.join('');
    return JSON.stringify(val);
  }
  return String(val);
};

const productSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  categoryId: z.string().min(1, "Please select a category"),
  subCategoryId: z.string().optional(),
  marketPrice: z.string().optional(),
  sellingPrice: z.string().min(1, "Selling price is required"),
  vendorPrice: z.string().min(1, "Vendor price is required"),
  weight: z.string().optional(),
  pieces: z.string().optional(),
  isActive: z.boolean().default(true),
  isMandatory: z.boolean().default(false),
  images: z
    .any()
    .refine((files) => files && files.length <= 4, "You can upload up to 4 images max.")
    .refine(
      (files) => {
        if (!files) return true;
        for (let i = 0; i < files.length; i++) {
          if (files[i].size > MAX_FILE_SIZE) return false;
        }
        return true;
      },
      `Max file size is 5MB.`
    )
    .refine(
      (files) => {
        if (!files) return true;
        for (let i = 0; i < files.length; i++) {
          if (!ACCEPTED_IMAGE_TYPES.includes(files[i].type)) return false;
        }
        return true;
      },
      "Only .jpg, .jpeg, .png and .webp formats are supported."
    ),
});

export default function Products() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: rawProducts, isLoading: isProductsLoading } = useGetAllProducts();
  const { data: categories, isLoading: isCategoriesLoading } = useGetAllCategories();

  const { mutate: createProduct, isPending: isCreatingProduct } = useCreateProduct();

  const products = rawProducts?.products || rawProducts || [];

  const productForm = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: "",
      subCategoryId: "",
      marketPrice: "",
      sellingPrice: "",
      vendorPrice: "",
      weight: "",
      pieces: "",
      isActive: true,
      isMandatory: false,
    },
  });

  const selectedCategoryId = productForm.watch("categoryId");
  const { data: subCategories, isLoading: isSubCategoriesLoading } = useGetAllSubCategories(selectedCategoryId);

  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return products.filter((product: any) =>
      product.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const onSubmit = (values: z.infer<typeof productSchema>) => {
    const formData = new FormData();
    formData.append("name", values.name);
    if (values.description) formData.append("description", values.description);
    formData.append("categoryId", values.categoryId);
    if (values.subCategoryId) formData.append("subCategoryId", values.subCategoryId);
    if (values.marketPrice) formData.append("marketPrice", values.marketPrice);
    formData.append("sellingPrice", values.sellingPrice);
    formData.append("vendorPrice", values.vendorPrice);
    if (values.weight) formData.append("weight", values.weight);
    if (values.pieces) formData.append("pieces", values.pieces);
    formData.append("isActive", String(values.isActive));
    formData.append("isMandatory", String(values.isMandatory));

    if (values.images && values.images.length > 0) {
      for (let i = 0; i < values.images.length; i++) {
        formData.append("images", values.images[i]);
      }
    }

    createProduct(formData, {
      onSuccess: () => {
        setIsModalOpen(false);
        productForm.reset();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Products</h1>
        <p className="text-muted-foreground">Manage your product catalog globally</p>
      </div>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
              </DialogHeader>
              <Form {...productForm}>
                <form onSubmit={productForm.handleSubmit(onSubmit)} className="grid gap-4 py-4">
                  <FormField control={productForm.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name</FormLabel>
                      <FormControl><Input placeholder="Enter product name" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={productForm.control} name="categoryId" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={(val) => {
                          field.onChange(val);
                          productForm.setValue("subCategoryId", ""); // reset subcategory on category change
                        }} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((cat: any) => (
                              <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={productForm.control} name="subCategoryId" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sub-Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value} disabled={!selectedCategoryId || isSubCategoriesLoading || !subCategories?.length}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select sub-category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {subCategories?.map((subCat: any) => (
                              <SelectItem key={subCat.id} value={subCat.id.toString()}>{subCat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <FormField control={productForm.control} name="sellingPrice" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selling Price (₹)</FormLabel>
                        <FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={productForm.control} name="marketPrice" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Market Price (₹)</FormLabel>
                        <FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={productForm.control} name="vendorPrice" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor Price (₹)</FormLabel>
                        <FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={productForm.control} name="weight" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (e.g. 500g, 1kg)</FormLabel>
                        <FormControl><Input placeholder="Weight" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={productForm.control} name="pieces" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pieces (e.g. 5 pcs)</FormLabel>
                        <FormControl><Input placeholder="Pieces" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2 mb-2">
                    <FormField control={productForm.control} name="isActive" render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Active Product</FormLabel>
                        </div>
                      </FormItem>
                    )} />

                    <FormField control={productForm.control} name="isMandatory" render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Mandatory</FormLabel>
                        </div>
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={productForm.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl><Textarea placeholder="Enter product description" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={productForm.control} name="images" render={({ field: { value, onChange, ...fieldProps } }) => (
                    <FormItem>
                      <FormLabel>Images (Max 4)</FormLabel>
                      <FormControl>
                        <Input
                          {...fieldProps}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(event) => onChange(event.target.files && event.target.files.length > 0 ? event.target.files : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <Button type="submit" className="w-full mt-4" disabled={isCreatingProduct}>
                    {isCreatingProduct ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Create Product
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Weight/Pieces</TableHead>
              <TableHead>Mandatory</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isProductsLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <div className="flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span className="ml-2">Loading products...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product: any) => {
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="w-10 h-10 rounded overflow-hidden bg-muted flex items-center justify-center">
                        {product.images?.[0]?.image?.url ? (
                          <img src={product.images[0].image.url} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                      <div className="font-medium">{product.category?.name || "N/A"}</div>
                      {product.subCategory?.name && <div className="text-xs text-muted-foreground">{product.subCategory.name}</div>}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-success">₹{formatPrice(product.sellingPrice)}</div>
                      {(product.marketPrice !== null && product.marketPrice !== undefined) && <div className="text-xs text-muted-foreground line-through">₹{formatPrice(product.marketPrice)}</div>}
                    </TableCell>
                    <TableCell>
                      {product.weight && <div className="text-xs">{formatText(product.weight)}</div>}
                      {product.pieces && <div className="text-xs">{formatText(product.pieces)}</div>}
                      {!product.weight && !product.pieces && <div className="text-xs text-muted-foreground">-</div>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.isMandatory ? "destructive" : "secondary"}>
                        {product.isMandatory ? "Yes" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.isActive ? "default" : "secondary"}>
                        {product.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
