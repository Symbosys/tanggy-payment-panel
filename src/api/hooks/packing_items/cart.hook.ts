import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetCart = () => {
  return useQuery({
    queryKey: ["packing-cart"],
    queryFn: async () => {
      const { data } = await apiClient.get(`/packing/cart`);
      return data.data || data;
    },
  });
};

export const useAddToCart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post("/packing/cart/items", data);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Item added to cart");
      queryClient.invalidateQueries({ queryKey: ["packing-cart"] });
    },
    onError: showError,
  });
};

export const useUpdateCartItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string | number; quantity: number }) => {
      const response = await apiClient.put(`/packing/cart/items/${itemId}`, { quantity });
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Cart item updated");
      queryClient.invalidateQueries({ queryKey: ["packing-cart"] });
    },
    onError: showError,
  });
};

export const useRemoveFromCart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string | number) => {
      const response = await apiClient.delete(`/packing/cart/items/${itemId}`);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Item removed from cart");
      queryClient.invalidateQueries({ queryKey: ["packing-cart"] });
    },
    onError: showError,
  });
};

export const useClearCart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.delete(`/packing/cart`);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Cart cleared");
      queryClient.invalidateQueries({ queryKey: ["packing-cart"] });
    },
    onError: showError,
  });
};

export const useSyncCartPrices = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post(`/packing/cart/sync-prices`);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Cart prices synced");
      queryClient.invalidateQueries({ queryKey: ["packing-cart"] });
    },
    onError: showError,
  });
};
