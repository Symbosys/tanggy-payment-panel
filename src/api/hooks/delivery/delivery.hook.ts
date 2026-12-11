import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export interface GetDeliveryPartnersParams {
  page?: number;
  limit?: number;
  status?: string;
  isApproved?: string | boolean;
}

export const useGetAllDeliveryPartners = (params?: GetDeliveryPartnersParams) => {
  return useInfiniteQuery({
    queryKey: ["deliveryPartners", params],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await apiClient.get("/delivery/all", {
        params: { ...params, page: pageParam },
      });
      return data.data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination && lastPage.pagination.currentPage < lastPage.pagination.totalPages) {
        return lastPage.pagination.currentPage + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};

export const useGetDeliveryPartnerById = (deliveryPartnerId?: string | number) => {
    return useQuery({
        queryKey: ["deliveryPartner", deliveryPartnerId],
        queryFn: async () => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/delivery-partner?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/delivery-partner";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};

export const useUpdateDeliveryPartner = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ deliveryPartnerId, data }: { deliveryPartnerId?: string | number, data: FormData | any }) => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/delivery-partner?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/delivery-partner";
            
            const isFormData = data instanceof FormData;
            const headers = isFormData ? { "Content-Type": "multipart/form-data" } : undefined;
            
            const response = await apiClient.put(endpoint, data, { headers });
            return response.data;
        },
        onSuccess: (data, variables) => {
            showSuccess(data.message || "Delivery partner updated successfully");
            queryClient.invalidateQueries({ queryKey: ["deliveryPartners"] });
            queryClient.invalidateQueries({ queryKey: ["deliveryPartner", variables.deliveryPartnerId] });
        },
        onError: showError,
    });
};
