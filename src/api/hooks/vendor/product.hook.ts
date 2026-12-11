import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useUpdateVendorInventory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ vendorId, data }: { vendorId?: string | number; data: any }) => {
            const endpoint = vendorId ? `/vendor/inventory/update?id=${vendorId}` : "/vendor/inventory/update";
            const response = await apiClient.post(endpoint, data);
            return response.data;
        },
        onSuccess: (data) => {
            showSuccess(data.message || "Inventory updated successfully");
            queryClient.invalidateQueries({ queryKey: ["vendorCategories"] });
            queryClient.invalidateQueries({ queryKey: ["vendorProducts"] });
        },
        onError: showError,
    });
};

export const useGetVendorCategories = (vendorId?: string | number) => {
    return useQuery({
        queryKey: ["vendorCategories", vendorId],
        queryFn: async () => {
            const endpoint = vendorId ? `/vendor/inventory/categories?vendorId=${vendorId}` : "/vendor/inventory/categories";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};

export const useGetVendorProducts = (vendorId?: string | number) => {
    return useQuery({
        queryKey: ["vendorProducts", vendorId],
        queryFn: async () => {
            const endpoint = vendorId ? `/vendor/inventory/products?vendorId=${vendorId}` : "/vendor/inventory/products";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};
