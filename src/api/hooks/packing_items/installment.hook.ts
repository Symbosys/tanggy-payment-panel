import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetInstallmentsSummary = () => {
  return useQuery({
    queryKey: ["packing-installments-summary"],
    queryFn: async () => {
      const { data } = await apiClient.get(`/packing/installments/summary`);
      return data.data || data;
    },
  });
};

export const useGetInstallmentPlans = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: ["packing-installment-plans", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
          }
        });
      }
      const endpoint = `/packing/installments/plans${params.toString() ? `?${params.toString()}` : ""}`;
      const { data } = await apiClient.get(endpoint);
      return data.data || data;
    },
  });
};

export const useGetInstallmentPlanById = (planId?: string | number) => {
  return useQuery({
    queryKey: ["packing-installment-plan", planId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/packing/installments/plans/${planId}`);
      return data.data || data;
    },
    enabled: !!planId,
  });
};

export const useGetInstallments = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: ["packing-installments", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
          }
        });
      }
      const endpoint = `/packing/installments${params.toString() ? `?${params.toString()}` : ""}`;
      const { data } = await apiClient.get(endpoint);
      return data.data || data;
    },
  });
};

export const useProcessInstallmentPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ installmentId, paymentMethod }: { installmentId: string | number; paymentMethod?: string }) => {
      const response = await apiClient.post(`/packing/installments/${installmentId}/process`, { paymentMethod });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Installment payment processed");
      queryClient.invalidateQueries({ queryKey: ["packing-installments"] });
      queryClient.invalidateQueries({ queryKey: ["packing-installment-plan"] });
      queryClient.invalidateQueries({ queryKey: ["packing-installments-summary"] });
    },
    onError: showError,
  });
};

export const useUpdateInstallmentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ installmentId, status }: { installmentId: string | number; status: string }) => {
      const response = await apiClient.put(`/packing/installments/${installmentId}/status`, { status });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Installment status updated");
      queryClient.invalidateQueries({ queryKey: ["packing-installments"] });
      queryClient.invalidateQueries({ queryKey: ["packing-installment-plan"] });
    },
    onError: showError,
  });
};

export const useMarkOverdueInstallments = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post(`/packing/installments/mark-overdue`);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Overdue installments updated successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-installments"] });
      queryClient.invalidateQueries({ queryKey: ["packing-installment-plan"] });
    },
    onError: showError,
  });
};
