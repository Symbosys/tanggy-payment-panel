import { useInfiniteQuery } from "@tanstack/react-query";
import apiClient from "../../apiClient";

export interface GetDeliveryWalletTransactionsParams {
  deliveryPartnerId?: string | number;
  limit?: number;
  transactionType?: string;
}

export const useGetDeliveryPartnerWalletTransactions = (params?: GetDeliveryWalletTransactionsParams) => {
  return useInfiniteQuery({
    queryKey: ["deliveryWalletTransactions", params],
    queryFn: async ({ pageParam = 1 }) => {
      // NOTE: Make sure /delivery/wallet routes are actually bound in backend route.ts for this to work natively
      const { data } = await apiClient.get("/delivery/wallet/all", {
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
