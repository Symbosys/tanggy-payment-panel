import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetRefunds = (params?: { page?: number; limit?: number; status?: string; userId?: string | number; reason?: string }) => {
  return useQuery({
    queryKey: ["refunds", params],
    queryFn: async () => {
      const { data } = await apiClient.get("/payout/refund/all", { params });
      return data.data;
    },
  });
};

export const useCompleteRefund = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, referenceId, description }: { id: string | number; referenceId: string; description?: string }) => {
      const response = await apiClient.patch(`/payout/refund/admin/${id}/complete`, { referenceId, description });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Refund processed and completed successfully");
      queryClient.invalidateQueries({ queryKey: ["refunds"] });
    },
    onError: showError,
  });
};

export const useRejectRefund = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rejectReason }: { id: string | number; rejectReason: string }) => {
      const response = await apiClient.patch(`/payout/refund/admin/${id}/reject`, { rejectReason });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Refund request rejected successfully");
      queryClient.invalidateQueries({ queryKey: ["refunds"] });
    },
    onError: showError,
  });
};

export const useBatchCompleteRefunds = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, referenceId, description }: { ids: (string | number)[]; referenceId?: string; description?: string }) => {
      const response = await apiClient.patch(`/payout/refund/admin/batch-approve`, { ids, referenceId, description });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Batch refunds approved successfully");
      queryClient.invalidateQueries({ queryKey: ["refunds"] });
    },
    onError: showError,
  });
};

