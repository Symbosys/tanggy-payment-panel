import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useVerifyVendorDocument = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: any) => {
            const response = await apiClient.post("/vendor/document/verify", data);
            return response.data;
        },
        onSuccess: (data) => {
            showSuccess(data.message || "Document verified/updated successfully");
            queryClient.invalidateQueries({ queryKey: ["vendorDocument"] });
            queryClient.invalidateQueries({ queryKey: ["vendors"] });
        },
        onError: showError,
    });
};

export const useGetVendorDocument = (vendorId: string | number) => {
    return useQuery({
        queryKey: ["vendorDocument", vendorId],
        queryFn: async () => {
            const { data } = await apiClient.get(`/vendor/document/${vendorId}`);
            return data.data;
        },
        enabled: !!vendorId,
    });
};
