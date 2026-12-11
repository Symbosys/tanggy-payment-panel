import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useCreateBankAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post("/vendor/bank/create", data);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Bank account created successfully");
      queryClient.invalidateQueries({ queryKey: ["vendorBankAccounts"] });
    },
    onError: showError,
  });
};

export const useGetAllVendorBankAccounts = () => {
    return useQuery({
        queryKey: ["vendorBankAccounts"],
        queryFn: async () => {
            const { data } = await apiClient.get("/vendor/bank/all");
            return data.data;
        },
    });
};

export const useGetBankAccountById = (bankId: string | number) => {
    return useQuery({
        queryKey: ["vendorBankAccount", bankId],
        queryFn: async () => {
            const { data } = await apiClient.get(`/vendor/bank/detail/${bankId}`);
            return data.data;
        },
        enabled: !!bankId,
    });
};

export const useUpdateBankAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ bankId, data }: { bankId: string | number, data: any }) => {
            const response = await apiClient.put(`/vendor/bank/update/${bankId}`, data);
            return response.data;
        },
        onSuccess: (data, variables) => {
            showSuccess(data.message || "Bank account updated successfully");
            queryClient.invalidateQueries({ queryKey: ["vendorBankAccounts"] });
            queryClient.invalidateQueries({ queryKey: ["vendorBankAccount", variables.bankId] });
        },
        onError: showError,
    });
};
