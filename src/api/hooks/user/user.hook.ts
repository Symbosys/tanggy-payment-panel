import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";
import { AxiosError } from "axios";

export const useGetUserProfile = (userId?: number | string) => {
    return useQuery({
        queryKey: ["userProfile", userId],
        queryFn: async () => {
            const { data } = await apiClient.get("/user/profile", {
                params: userId ? { id: userId } : undefined,
            });
            return data.data;
        },
    });
};

export const useUpdateUserProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({
            userId,
            userData,
        }: {
            userId?: number | string;
            userData: { name?: string; email?: string };
        }) => {
            const { data } = await apiClient.put("/user/update", userData, {
                params: userId ? { id: userId } : undefined,
            });
            return data;
        },
        onSuccess: (data, variables) => {
            showSuccess(data.message || "User profile updated successfully");
            queryClient.invalidateQueries({ queryKey: ["userProfile", variables.userId] });
        },
        onError: (error: AxiosError | Error) => {
            showError(error);
        },
    });
};

export interface GetAllUsersParams {
    limit?: number;
    name?: string;
    email?: string;
    phone?: string;
}

export const useGetAllUsers = (params?: GetAllUsersParams) => {
    return useInfiniteQuery({
        queryKey: ["allUsers", params],
        queryFn: async ({ pageParam = 1 }) => {
            const { data } = await apiClient.get("/user/all", {
                params: {
                    page: pageParam,
                    limit: params?.limit || 10,
                    name: params?.name || undefined,
                    email: params?.email || undefined,
                    phone: params?.phone || undefined,
                },
            });
            return data.data; // Expected to contain users, total, totalPages, currentPage, count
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
