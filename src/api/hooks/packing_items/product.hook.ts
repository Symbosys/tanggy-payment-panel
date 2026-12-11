import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetAllPackingProducts = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: ["packing-products", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
          }
        });
      }
      const endpoint = `/packing/products${params.toString() ? `?${params.toString()}` : ""}`;
      const { data } = await apiClient.get(endpoint);
      return data.data || data;
    },
  });
};

export const useGetPackingProductById = (id?: string | number) => {
  return useQuery({
    queryKey: ["packing-product", id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/packing/products/${id}`);
      return data.data || data;
    },
    enabled: !!id,
  });
};

export const useCreatePackingProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiClient.post("/packing/products", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Packing product created successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-products"] });
    },
    onError: showError,
  });
};

export const useUpdatePackingProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string | number; data: FormData | any }) => {
      const isFormData = data instanceof FormData;
      const headers = isFormData ? { "Content-Type": "multipart/form-data" } : undefined;
      const response = await apiClient.put(`/packing/products/${id}`, data, { headers });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Packing product updated successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-products"] });
      queryClient.invalidateQueries({ queryKey: ["packing-product", variables.id] });
    },
    onError: showError,
  });
};

export const useDeletePackingProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string | number) => {
      const response = await apiClient.delete(`/packing/products/${id}`);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Packing product deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-products"] });
    },
    onError: showError,
  });
};

export const useToggleProductAvailability = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isAvailable }: { id: string | number, isAvailable: boolean }) => {
      const response = await apiClient.patch(`/packing/products/${id}/availability`, { isAvailable });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Product availability updated");
      queryClient.invalidateQueries({ queryKey: ["packing-products"] });
      queryClient.invalidateQueries({ queryKey: ["packing-product", variables.id] });
    },
    onError: showError,
  });
};

export const useToggleProductActive = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string | number, isActive: boolean }) => {
      const response = await apiClient.patch(`/packing/products/${id}/active`, { isActive });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Product status updated");
      queryClient.invalidateQueries({ queryKey: ["packing-products"] });
      queryClient.invalidateQueries({ queryKey: ["packing-product", variables.id] });
    },
    onError: showError,
  });
};

export const useUpdateProductStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string | number, data: { currentStock?: number; minStockLevel?: number } }) => {
      const response = await apiClient.patch(`/packing/products/${id}/stock`, data);
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Stock updated successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-products"] });
      queryClient.invalidateQueries({ queryKey: ["packing-product", variables.id] });
    },
    onError: showError,
  });
};
