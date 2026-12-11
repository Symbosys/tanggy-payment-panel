import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

/**
 * Hook to retrieve all global settings
 */
export const useGetAllSettings = () => {
  return useQuery({
    queryKey: ["global-settings"],
    queryFn: async () => {
      const { data } = await apiClient.get(`/others/settings`);
      return data.data || data; // Contains settings and rawSettings
    },
  });
};

/**
 * Hook to create or update a specific setting
 */
export const useManageSetting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { key: string; value: string }) => {
      const response = await apiClient.post(`/others/settings/manage`, payload);
      return response.data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Setting updated successfully");
      queryClient.invalidateQueries({ queryKey: ["global-settings"] });
    },
    onError: showError,
  });
};
