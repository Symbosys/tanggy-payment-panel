import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useCreateDeliveryBankAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post("/delivery/bank/create", data);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Bank account created successfully");
      queryClient.invalidateQueries({ queryKey: ["deliveryBankAccounts"] });
    },
    onError: showError,
  });
};

export const useGetAllDeliveryBankAccounts = (deliveryPartnerId?: string | number) => {
    return useQuery({
        queryKey: ["deliveryBankAccounts", deliveryPartnerId],
        queryFn: async () => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/bank/all?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/bank/all";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};

export const useGetDeliveryBankAccountById = (bankId: string | number, deliveryPartnerId?: string | number) => {
    return useQuery({
        queryKey: ["deliveryBankAccount", bankId, deliveryPartnerId],
        queryFn: async () => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/bank/${bankId}?deliveryPartnerId=${deliveryPartnerId}` 
                : `/delivery/bank/${bankId}`;
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
        enabled: !!bankId,
    });
};

export const useUpdateDeliveryBankAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ bankId, deliveryPartnerId, data }: { bankId: string | number, deliveryPartnerId?: string | number, data: any }) => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/bank/${bankId}?deliveryPartnerId=${deliveryPartnerId}` 
                : `/delivery/bank/${bankId}`;
            const response = await apiClient.put(endpoint, data);
            return response.data;
        },
        onSuccess: (data, variables) => {
            showSuccess(data.message || "Bank account updated successfully");
            queryClient.invalidateQueries({ queryKey: ["deliveryBankAccounts"] });
            queryClient.invalidateQueries({ queryKey: ["deliveryBankAccount", variables.bankId] });
        },
        onError: showError,
    });
};
