import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export interface GetVendorsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export const useGetAllVendors = (params?: GetVendorsParams) => {
  return useInfiniteQuery({
    queryKey: ["vendors", params],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await apiClient.get("/vendor/all", {
        params: { ...params, page: pageParam },
      });
      return data.data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages) {
        return lastPage.currentPage + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};

export const useGetVendorById = (id?: string | number) => {
    return useQuery({
        queryKey: ["vendor", id],
        queryFn: async () => {
            const endpoint = id ? `/vendor/${id}` : "/vendor/me";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};

export const useUpdateVendor = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id?: string | number, data: FormData | any }) => {
            const endpoint = id ? `/vendor/${id}` : "/vendor/update";
            
            // Checking if data is FormData to apply appropriate headers
            const isFormData = data instanceof FormData;
            const headers = isFormData ? { "Content-Type": "multipart/form-data" } : undefined;
            
            const response = await apiClient.put(endpoint, data, { headers });
            return response.data;
        },
        onSuccess: (data, variables) => {
            showSuccess(data.message || "Vendor updated successfully");
            queryClient.invalidateQueries({ queryKey: ["vendors"] });
            if (variables.id) queryClient.invalidateQueries({ queryKey: ["vendor", variables.id] });
            else queryClient.invalidateQueries({ queryKey: ["vendor"] });
        },
        onError: showError,
    });
};
