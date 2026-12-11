import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useCreateSubCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiClient.post("/sub-category/create", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Subcategory created successfully");
      queryClient.invalidateQueries({ queryKey: ["subCategories"] });
    },
    onError: showError,
  });
};

export const useGetAllSubCategories = (categoryId?: string | number) => {
  return useQuery({
    queryKey: ["subCategories", categoryId],
    queryFn: async () => {
      const endpoint = categoryId 
        ? `/sub-category/all?categoryId=${categoryId}` 
        : "/sub-category/all";
      const { data } = await apiClient.get(endpoint);
      return data.data;
    },
  });
};

export const useGetSubCategoryById = (id?: string | number) => {
  return useQuery({
    queryKey: ["subCategory", id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/sub-category/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
};

export const useUpdateSubCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string | number; data: FormData | any }) => {
      const isFormData = data instanceof FormData;
      const headers = isFormData ? { "Content-Type": "multipart/form-data" } : undefined;
      const response = await apiClient.put(`/sub-category/${id}`, data, { headers });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Subcategory updated successfully");
      queryClient.invalidateQueries({ queryKey: ["subCategories"] });
      queryClient.invalidateQueries({ queryKey: ["subCategory", variables.id] });
    },
    onError: showError,
  });
};
