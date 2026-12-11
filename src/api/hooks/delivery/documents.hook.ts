import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useVerifyDeliveryDocument = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ deliveryPartnerId, data }: { deliveryPartnerId?: string | number, data: any }) => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/document/verify?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/document/verify";
            const response = await apiClient.post(endpoint, data);
            return response.data;
        },
        onSuccess: (data) => {
            showSuccess(data.message || "Document verified/updated successfully");
            queryClient.invalidateQueries({ queryKey: ["deliveryDocument"] });
            queryClient.invalidateQueries({ queryKey: ["deliveryPartners"] });
        },
        onError: showError,
    });
};

export const useGetDeliveryDocument = (deliveryPartnerId?: string | number) => {
    return useQuery({
        queryKey: ["deliveryDocument", deliveryPartnerId],
        queryFn: async () => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/document/all?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/document/all";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};
