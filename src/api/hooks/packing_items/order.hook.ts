import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetOrdersSummary = () => {
  return useQuery({
    queryKey: ["packing-orders-summary"],
    queryFn: async () => {
      const { data } = await apiClient.get(`/packing/orders/summary`);
      return data.data || data;
    },
  });
};

export const useGetVendorOrders = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: ["packing-orders", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
          }
        });
      }
      const endpoint = `/packing/orders${params.toString() ? `?${params.toString()}` : ""}`;
      const { data } = await apiClient.get(endpoint);
      return data.data || data;
    },
  });
};

export const useGetAllOrders = (filters?: Record<string, any>) => {
  return useQuery({
    queryKey: ["all-packing-orders", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            params.append(key, String(value));
          }
        });
      }
      const endpoint = `/packing/orders/all${params.toString() ? `?${params.toString()}` : ""}`;
      const { data } = await apiClient.get(endpoint);
      return data.data || data;
    },
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiClient.post("/packing/orders", orderData);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Order created successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-orders"] });
      queryClient.invalidateQueries({ queryKey: ["packing-cart"] });
      queryClient.invalidateQueries({ queryKey: ["packing-orders-summary"] });
    },
    onError: showError,
  });
};

export const useGetOrderById = (orderId?: string | number) => {
  return useQuery({
    queryKey: ["packing-order", orderId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/packing/orders/${orderId}`);
      return data.data || data;
    },
    enabled: !!orderId,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string | number; status: string }) => {
      const response = await apiClient.put(`/packing/orders/${orderId}/status`, { status });
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Order status updated");
      queryClient.invalidateQueries({ queryKey: ["packing-orders"] });
      queryClient.invalidateQueries({ queryKey: ["packing-order", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ["packing-orders-summary"] });
    },
    onError: showError,
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: string | number) => {
      const response = await apiClient.post(`/packing/orders/${orderId}/cancel`);
      return response.data;
    },
    onSuccess: (data, variables) => {
      showSuccess(data.message || "Order cancelled successfully");
      queryClient.invalidateQueries({ queryKey: ["packing-orders"] });
      queryClient.invalidateQueries({ queryKey: ["packing-order", variables] });
      queryClient.invalidateQueries({ queryKey: ["packing-orders-summary"] });
    },
    onError: showError,
  });
};
