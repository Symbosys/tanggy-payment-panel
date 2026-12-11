import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";

export type SubscriptionType = "DAILY" | "MONTHLY";

export interface SubscriptionPlan {
  id: string;
  name: string;
  type: SubscriptionType;
  price: number | string;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    vendorSubscriptions: number;
  };
}

export interface CreateSubscriptionPayload {
  name: string;
  type: SubscriptionType;
  price: number;
  description?: string;
  isActive?: boolean;
}

export interface UpdateSubscriptionPayload {
  name?: string;
  type?: SubscriptionType;
  price?: number;
  description?: string;
  isActive?: boolean;
}

// ========================================================
// 🎣 Query Hooks
// ========================================================

/**
 * Fetch all subscription plans (Admin)
 */
export const useGetAllSubscriptionPlans = () => {
  return useQuery<SubscriptionPlan[]>({
    queryKey: ["admin-subscription-plans"],
    queryFn: async () => {
      const { data } = await apiClient.get("/subscription/admin");
      return data.data;
    },
  });
};

// ========================================================
// ⚡ Mutation Hooks
// ========================================================

/**
 * Create a new subscription plan
 */
export const useCreateSubscriptionPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateSubscriptionPayload) => {
      const { data } = await apiClient.post("/subscription/admin", payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-plans"] });
    },
  });
};

/**
 * Update an existing subscription plan
 */
export const useUpdateSubscriptionPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateSubscriptionPayload }) => {
      const { data } = await apiClient.put(`/subscription/admin/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-plans"] });
    },
  });
};

/**
 * Delete or deactivate a subscription plan
 */
export const useDeleteSubscriptionPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete(`/subscription/admin/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-plans"] });
    },
  });
};

// ========================================================
// 🧑‍🍳 Vendor Subscriptions (Audit & Management)
// ========================================================

export interface VendorSubscriptionRecord {
  id: string;
  vendorId: string;
  subscriptionId: string;
  pricePaid: number | string;
  startDate?: string | null;
  endDate?: string | null;
  status: "PENDING" | "ACTIVE" | "EXPIRED" | "CANCELLED";
  createdAt: string;
  vendor: {
    id: string;
    shopName?: string | null;
    ownerName?: string | null;
    mobile?: string | null;
    city?: string | null;
    status?: string | null;
    isApproved?: boolean;
  };
  subscription: {
    id: string;
    name: string;
    type: SubscriptionType;
    price: number | string;
    description?: string | null;
    isActive: boolean;
  };
}

export interface VendorSubscriptionsResponse {
  records: VendorSubscriptionRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface VendorSubscriptionQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  vendorId?: string;
}

/**
 * Fetch all vendor subscriptions (Admin)
 */
export const useGetVendorSubscriptions = (params?: VendorSubscriptionQueryParams) => {
  return useQuery<VendorSubscriptionsResponse>({
    queryKey: ["admin-vendor-subscriptions", params],
    queryFn: async () => {
      const { data } = await apiClient.get("/subscription/admin/vendors", { params });
      return data.data;
    },
  });
};

/**
 * Update vendor subscription price or status (Admin)
 */
export const useUpdateVendorSubscriptionPrice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      pricePaid,
      status,
    }: {
      id: string;
      pricePaid?: number;
      status?: string;
    }) => {
      const { data } = await apiClient.put(`/subscription/admin/vendors/${id}`, {
        pricePaid,
        status,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vendor-subscriptions"] });
    },
  });
};

// ========================================================
// 📢 Subscription Payment Broadcast Hooks
// ========================================================

export type BroadcastStatusType =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "PARTIALLY_FAILED"
  | "FAILED";

export type BroadcastItemStatusType =
  | "PENDING"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED";

export interface SubscriptionBroadcastRecord {
  id: string;
  broadcastCode: string;
  type: SubscriptionType;
  runDate: string;
  status: BroadcastStatusType;
  totalVendors: number;
  successCount: number;
  failedCount: number;
  totalAmountDeducted: number | string;
  initiatedBy: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionBroadcastItemRecord {
  id: string;
  broadcastId: string;
  vendorId: string;
  subscriptionId?: string | null;
  vendorSubscriptionId?: string | null;
  amount: number | string;
  status: BroadcastItemStatusType;
  failureReason?: string | null;
  retryCount: number;
  lastRetryAt?: string | null;
  walletBalanceBefore?: number | string | null;
  walletBalanceAfter?: number | string | null;
  walletTransactionId?: string | null;
  createdAt: string;
  vendor: {
    id: string;
    shopName?: string | null;
    ownerName?: string | null;
    mobile?: string | null;
    city?: string | null;
  };
  subscription?: {
    id: string;
    name: string;
    type: SubscriptionType;
  } | null;
  vendorSubscription?: {
    id: string;
    startDate?: string | null;
    endDate?: string | null;
    status: string;
  } | null;
}

export interface BroadcastsResponse {
  broadcasts: SubscriptionBroadcastRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BroadcastItemsResponse {
  items: SubscriptionBroadcastItemRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * Fetch all payment broadcasts with filtering
 */
export const useGetPaymentBroadcasts = (params?: {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
}) => {
  return useQuery<BroadcastsResponse>({
    queryKey: ["admin-subscription-broadcasts", params],
    queryFn: async () => {
      const { data } = await apiClient.get("/subscription/admin/broadcasts", { params });
      return data.data;
    },
    refetchInterval: (query) => {
      // Auto-poll every 3 seconds if any broadcast is still PROCESSING
      const hasActive = query.state.data?.broadcasts?.some(
        (b) => b.status === "PROCESSING" || b.status === "PENDING"
      );
      return hasActive ? 3000 : false;
    },
  });
};

/**
 * Fetch a single broadcast by ID
 */
export const useGetPaymentBroadcastById = (id: string | undefined) => {
  return useQuery<SubscriptionBroadcastRecord>({
    queryKey: ["admin-subscription-broadcast", id],
    queryFn: async () => {
      if (!id) throw new Error("Broadcast ID required");
      const { data } = await apiClient.get(`/subscription/admin/broadcasts/${id}`);
      return data.data;
    },
    enabled: Boolean(id),
    refetchInterval: (query) => {
      // Auto-poll if broadcast is still in progress
      const isProcessing =
        query.state.data?.status === "PROCESSING" || query.state.data?.status === "PENDING";
      return isProcessing ? 3000 : false;
    },
  });
};

/**
 * Fetch items within a broadcast (vendor deductions)
 */
export const useGetBroadcastItems = (
  broadcastId: string | undefined,
  params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }
) => {
  return useQuery<BroadcastItemsResponse>({
    queryKey: ["admin-broadcast-items", broadcastId, params],
    queryFn: async () => {
      if (!broadcastId) throw new Error("Broadcast ID required");
      const { data } = await apiClient.get(
        `/subscription/admin/broadcasts/${broadcastId}/items`,
        { params }
      );
      return data.data;
    },
    enabled: Boolean(broadcastId),
  });
};

/**
 * Trigger/Run a new payment broadcast (DAILY or MONTHLY)
 */
export const useCreateAndRunPaymentBroadcast = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      type,
      notes,
    }: {
      type: SubscriptionType;
      notes?: string;
    }) => {
      const { data } = await apiClient.post("/subscription/admin/broadcasts/run", {
        type,
        notes,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-broadcasts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-vendor-subscriptions"] });
    },
  });
};

/**
 * Retry an individual failed vendor item
 */
export const useRetrySingleBroadcastItem = (broadcastId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      const { data } = await apiClient.post(
        `/subscription/admin/broadcasts/items/${itemId}/retry`
      );
      return data.data;
    },
    onSuccess: () => {
      if (broadcastId) {
        queryClient.invalidateQueries({ queryKey: ["admin-broadcast-items", broadcastId] });
        queryClient.invalidateQueries({ queryKey: ["admin-subscription-broadcast", broadcastId] });
      }
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-broadcasts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-vendor-subscriptions"] });
    },
  });
};

/**
 * Retry all failed vendor deductions in a broadcast
 */
export const useRetryAllFailedBroadcastItems = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (broadcastId: string) => {
      const { data } = await apiClient.post(
        `/subscription/admin/broadcasts/${broadcastId}/retry-all`
      );
      return data.data;
    },
    onSuccess: (_, broadcastId) => {
      queryClient.invalidateQueries({ queryKey: ["admin-broadcast-items", broadcastId] });
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-broadcast", broadcastId] });
      queryClient.invalidateQueries({ queryKey: ["admin-subscription-broadcasts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-vendor-subscriptions"] });
    },
  });
};

