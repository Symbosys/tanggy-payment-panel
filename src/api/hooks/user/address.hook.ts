import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";
import { AxiosError } from "axios";

export const useCreateAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (addressData: any) => {
            const { data } = await apiClient.post("/user/address/create", addressData);
            return data;
        },
        onSuccess: (data) => {
            showSuccess(data.message || "Address created successfully");
            queryClient.invalidateQueries({ queryKey: ["userAddresses"] });
        },
        onError: (error: AxiosError | Error) => {
            showError(error);
        },
    });
};

export const useGetAllAddresses = (userId?: string | number) => {
    return useQuery({
        queryKey: ["userAddresses", userId],
        queryFn: async () => {
            const { data } = await apiClient.get("/user/address/all", {
                params: userId ? { userId } : undefined,
            });
            return data.data;
        },
    });
};

export const useGetAddressById = (id: string | number) => {
    return useQuery({
        queryKey: ["userAddress", id],
        queryFn: async () => {
            const { data } = await apiClient.get(`/user/address/${id}`);
            return data.data;
        },
        enabled: !!id,
    });
};

export const useUpdateAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, addressData }: { id: string | number; addressData: any }) => {
            const { data } = await apiClient.put(`/user/address/${id}`, addressData);
            return data;
        },
        onSuccess: (data, variables) => {
            showSuccess(data.message || "Address updated successfully");
            queryClient.invalidateQueries({ queryKey: ["userAddresses"] });
            queryClient.invalidateQueries({ queryKey: ["userAddress", variables.id] });
        },
        onError: (error: AxiosError | Error) => {
            showError(error);
        },
    });
};

export const useDeleteAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string | number) => {
            const { data } = await apiClient.delete(`/user/address/${id}`);
            return data;
        },
        onSuccess: (data) => {
            showSuccess(data.message || "Address deleted successfully");
            queryClient.invalidateQueries({ queryKey: ["userAddresses"] });
        },
        onError: (error: AxiosError | Error) => {
            showError(error);
        },
    });
};
