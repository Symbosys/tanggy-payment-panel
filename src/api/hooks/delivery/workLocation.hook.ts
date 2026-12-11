import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

export const useGetDeliveryWorkLocation = (deliveryPartnerId?: string | number) => {
    return useQuery({
        queryKey: ["deliveryWorkLocation", deliveryPartnerId],
        queryFn: async () => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/work-location?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/work-location";
            const { data } = await apiClient.get(endpoint);
            return data.data;
        },
    });
};

export const useUpdateDeliveryWorkLocation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ deliveryPartnerId, data }: { deliveryPartnerId?: string | number, data: any }) => {
            const endpoint = deliveryPartnerId 
                ? `/delivery/work-location?deliveryPartnerId=${deliveryPartnerId}` 
                : "/delivery/work-location";
            const response = await apiClient.put(endpoint, data);
            return response.data;
        },
        onSuccess: (data) => {
            showSuccess(data.message || "Work location updated successfully");
            queryClient.invalidateQueries({ queryKey: ["deliveryWorkLocation"] });
        },
        onError: showError,
    });
};
