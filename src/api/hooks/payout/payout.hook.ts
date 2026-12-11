import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetVendorPayouts = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  vendorId?: string | number;
  date?: string;
  startDate?: string;
  endDate?: string;
}) => {
  return useQuery({
    queryKey: ["vendorPayouts", params],
    queryFn: async () => {
      const { data } = await apiClient.get("/vendor/payout/all", { params });
      return data.data;
    },
  });
};

export const useCompletePayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reference }: { id: string | number; reference?: string }) => {
      const response = await apiClient.patch(`/vendor/payout/admin/${id}/complete`, { reference });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Payout completed successfully");
      queryClient.invalidateQueries({ queryKey: ["vendorPayouts"] });
    },
    onError: showError,
  });
};

export const useRejectPayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rejectReason }: { id: string | number; rejectReason: string }) => {
      const response = await apiClient.patch(`/vendor/payout/admin/${id}/reject`, { rejectReason });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Payout rejected successfully");
      queryClient.invalidateQueries({ queryKey: ["vendorPayouts"] });
    },
    onError: showError,
  });
};

export const useGetDeliveryPayouts = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  deliveryPartnerId?: string | number;
  date?: string;
  startDate?: string;
  endDate?: string;
}) => {
  return useQuery({
    queryKey: ["deliveryPayouts", params],
    queryFn: async () => {
      const { data } = await apiClient.get("/delivery/payout/all", { params });
      return data.data;
    },
  });
};

export const useCompleteDeliveryPayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reference }: { id: string | number; reference?: string }) => {
      const response = await apiClient.patch(`/delivery/payout/admin/${id}/complete`, { reference });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Payout completed successfully");
      queryClient.invalidateQueries({ queryKey: ["deliveryPayouts"] });
    },
    onError: showError,
  });
};

export const useRejectDeliveryPayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rejectReason }: { id: string | number; rejectReason: string }) => {
      const response = await apiClient.patch(`/delivery/payout/admin/${id}/reject`, { rejectReason });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Payout rejected successfully");
      queryClient.invalidateQueries({ queryKey: ["deliveryPayouts"] });
    },
    onError: showError,
  });
};

export const useBatchCompleteVendorPayouts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, reference, remarks }: { ids: (string | number)[]; reference?: string; remarks?: string }) => {
      const response = await apiClient.patch(`/vendor/payout/admin/batch-approve`, { ids, reference, remarks });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Batch vendor payouts approved successfully");
      queryClient.invalidateQueries({ queryKey: ["vendorPayouts"] });
    },
    onError: showError,
  });
};

export const useBatchCompleteDeliveryPayouts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, reference, remarks }: { ids: (string | number)[]; reference?: string; remarks?: string }) => {
      const response = await apiClient.patch(`/delivery/payout/admin/batch-approve`, { ids, reference, remarks });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Batch delivery payouts approved successfully");
      queryClient.invalidateQueries({ queryKey: ["deliveryPayouts"] });
    },
    onError: showError,
  });
};

