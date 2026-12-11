import { useInfiniteQuery } from "@tanstack/react-query";
import apiClient from "../../apiClient";

export interface GetTransactionsParams {
  vendorId?: string | number;
  limit?: number;
  transactionType?: string;
}

export const useGetVendorWalletTransactions = (params?: GetTransactionsParams) => {
  return useInfiniteQuery({
    queryKey: ["vendorWalletTransactions", params],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await apiClient.get("/vendor/wallet/all", {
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
