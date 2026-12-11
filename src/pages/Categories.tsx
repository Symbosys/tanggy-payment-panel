import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Plus, Image as ImageIcon, ChevronRight, FolderTree } from "lucide-react";
import { useGetAllCategories, useCreateCategory } from "@/api/hooks/category/category.hook";
import { useGetAllSubCategories, useCreateSubCategory } from "@/api/hooks/sub_category/sub_category.hook";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const categorySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    description: z.string().optional(),
    image: z
        .any()
        .refine((files) => files?.length === 1, "Image is required.")
        .refine(
            (files) => files?.[0]?.size <= MAX_FILE_SIZE,
            `Max file size is 5MB.`
        )
        .refine(
            (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
            "Only .jpg, .jpeg, .png and .webp formats are supported."
        ),
});

const subCategorySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    description: z.string().optional(),
    image: z
        .any()
        .refine((files) => files?.length === 1, "Image is required.")
        .refine(
            (files) => files?.[0]?.size <= MAX_FILE_SIZE,
            `Max file size is 5MB.`
        )
        .refine(
            (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
            "Only .jpg, .jpeg, .png and .webp formats are supported."
        ),
});

export default function Categories() {
    const [selectedCategory, setSelectedCategory] = useState<any>(null);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isSubCategoryModalOpen, setIsSubCategoryModalOpen] = useState(false);

    const { data: categories, isLoading: isCategoriesLoading } = useGetAllCategories();
    const { data: subCategories, isLoading: isSubCategoriesLoading } = useGetAllSubCategories(selectedCategory?.id);

    const { mutate: createCategory, isPending: isCreatingCategory } = useCreateCategory();
    const { mutate: createSubCategory, isPending: isCreatingSubCategory } = useCreateSubCategory();

    // Reset selected category if it was deleted, or select first on load magically
    useEffect(() => {
        if (categories && categories.length > 0 && !selectedCategory) {
            setSelectedCategory(categories[0]);
        }
    }, [categories, selectedCategory]);

    const categoryForm = useForm<z.infer<typeof categorySchema>>({
        resolver: zodResolver(categorySchema),
        defaultValues: { name: "", description: "" },
    });

    const subCategoryForm = useForm<z.infer<typeof subCategorySchema>>({
        resolver: zodResolver(subCategorySchema),
        defaultValues: { name: "", description: "" },
    });

    const onCategorySubmit = (values: z.infer<typeof categorySchema>) => {
        const formData = new FormData();
        formData.append("name", values.name);
        if (values.description) formData.append("description", values.description);
        if (values.image?.[0]) formData.append("image", values.image[0]);

        createCategory(formData, {
            onSuccess: () => {
                setIsCategoryModalOpen(false);
                categoryForm.reset();
            },
        });
    };

    const onSubCategorySubmit = (values: z.infer<typeof subCategorySchema>) => {
        if (!selectedCategory) return;
        const formData = new FormData();
        formData.append("name", values.name);
        if (values.description) formData.append("description", values.description);
        if (values.image?.[0]) formData.append("image", values.image[0]);
        formData.append("categoryId", selectedCategory.id.toString());

        createSubCategory(formData, {
            onSuccess: () => {
                setIsSubCategoryModalOpen(false);
                subCategoryForm.reset();
            },
        });
    };

    return (
        <div className="space-y-6 flex flex-col h-full">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Categories</h1>
                <p className="text-muted-foreground">Manage your product categories and sub-categories</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6 flex-1 min-h-0">

                {/* Categories Panel */}
                <Card className="flex flex-col h-full md:max-h-[75vh]">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="space-y-1">
                            <CardTitle>Categories</CardTitle>
                            <CardDescription>Primary groupings</CardDescription>
                        </div>
                        <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm"><Plus className="w-4 h-4 mr-1" /> Add</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Category</DialogTitle>
                                </DialogHeader>
                                <Form {...categoryForm}>
                                    <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
                                        <FormField control={categoryForm.control} name="name" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Name</FormLabel>
                                                <FormControl><Input placeholder="e.g. Vegetables" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={categoryForm.control} name="description" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Description (Optional)</FormLabel>
                                                <FormControl><Textarea placeholder="Brief description..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={categoryForm.control} name="image" render={({ field: { value, onChange, ...fieldProps } }) => (
                                            <FormItem>
                                                <FormLabel>Image</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        {...fieldProps}
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(event) => onChange(event.target.files && event.target.files.length > 0 ? event.target.files : undefined)}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <div className="pt-2 flex justify-end">
                                            <Button type="submit" disabled={isCreatingCategory}>
                                                {isCreatingCategory ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                                Save Category
                                            </Button>
                                        </div>
                                    </form>
                                </Form>
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden p-0">
                        <ScrollArea className="h-full">
                            {isCategoriesLoading ? (
                                <div className="flex justify-center items-center py-10">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                </div>
                            ) : categories?.length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground text-sm">No categories found.</div>
                            ) : (
                                <div className="p-2 space-y-1">
                                    {categories?.map((category: any) => (
                                        <button
                                            key={category.id}
                                            onClick={() => setSelectedCategory(category)}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors border",
                                                selectedCategory?.id === category.id
                                                    ? "bg-primary/5 text-primary border-primary/20 font-medium"
                                                    : "hover:bg-muted border-transparent"
                                            )}
                                        >
                                            <div className="w-10 h-10 rounded overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center">
                                                {category.image?.url ? (
                                                    <img src={category.image.url} alt={category.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <ImageIcon className="w-5 h-5 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="truncate text-sm">{category.name}</p>
                                            </div>
                                            <ChevronRight className={cn(
                                                "w-4 h-4 text-muted-foreground",
                                                selectedCategory?.id === category.id && "text-primary"
                                            )} />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Sub-Categories Panel */}
                <Card className="flex flex-col h-full md:max-h-[75vh]">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="space-y-1">
                            <CardTitle>
                                Sub-Categories
                                {selectedCategory && <span className="text-muted-foreground text-sm ml-2 font-normal">in {selectedCategory.name}</span>}
                            </CardTitle>
                            <CardDescription>Secondary groupings</CardDescription>
                        </div>
                        <Dialog open={isSubCategoryModalOpen} onOpenChange={setIsSubCategoryModalOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm" disabled={!selectedCategory}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Sub-Category</DialogTitle>
                                </DialogHeader>
                                <Form {...subCategoryForm}>
                                    <form onSubmit={subCategoryForm.handleSubmit(onSubCategorySubmit)} className="space-y-4">
                                        <FormField control={subCategoryForm.control} name="name" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Name</FormLabel>
                                                <FormControl><Input placeholder="e.g. Root Vegetables" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={subCategoryForm.control} name="description" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Description (Optional)</FormLabel>
                                                <FormControl><Textarea placeholder="Brief description..." {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={subCategoryForm.control} name="image" render={({ field: { value, onChange, ...fieldProps } }) => (
                                            <FormItem>
                                                <FormLabel>Image</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        {...fieldProps}
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(event) => onChange(event.target.files && event.target.files.length > 0 ? event.target.files : undefined)}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <div className="pt-2 flex justify-end">
                                            <Button type="submit" disabled={isCreatingSubCategory}>
                                                {isCreatingSubCategory ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                                Save Sub-Category
                                            </Button>
                                        </div>
                                    </form>
                                </Form>
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden p-0">
                        {!selectedCategory ? (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground pt-10">
                                <FolderTree className="w-12 h-12 mb-2 opacity-20" />
                                <p>Select a category to view its sub-categories</p>
                            </div>
                        ) : isSubCategoriesLoading ? (
                            <div className="flex justify-center items-center py-10">
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            </div>
                        ) : (
                            <ScrollArea className="h-full">
                                {subCategories?.length === 0 ? (
                                    <div className="text-center py-10 text-muted-foreground text-sm">
                                        No sub-categories yet for {selectedCategory.name}.
                                    </div>
                                ) : (
                                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {subCategories?.map((sub: any) => (
                                            <div key={sub.id} className="border rounded-lg overflow-hidden group hover:border-primary/50 transition-colors">
                                                <div className="aspect-video bg-muted relative overflow-hidden">
                                                    {sub.image?.url ? (
                                                        <img src={sub.image.url} alt={sub.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <ImageIcon className="w-6 h-6 text-muted-foreground/30" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-3">
                                                    <h4 className="font-semibold text-sm truncate">{sub.name}</h4>
                                                    <p className="text-xs text-muted-foreground truncate" title={sub.description || ""}>
                                                        {sub.description || "No description"}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
