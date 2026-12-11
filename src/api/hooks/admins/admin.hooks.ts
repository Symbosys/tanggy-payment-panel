import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../apiClient";
import { showError, showSuccess } from "../../../utils/message";

// ── Auth hooks ──────────────────────────────────────────────

export const useAdminLogin = () => {
  return useMutation({
    mutationFn: async (payload: { email: string; password: string }) => {
      const { data } = await apiClient.post("/admin/login", payload);
      return data;
    },
    onSuccess: (data) => {
      // Persist token & admin data
      const token = data.token;
      localStorage.setItem("admin_token", token);
      localStorage.setItem("admin_data", JSON.stringify(data.data));

      // Set default Authorization header for future requests
      apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      showSuccess(data.message || "Login successful");
    },
    onError: showError,
  });
};

export const useAdminLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post("/admin/logout");
      return data;
    },
    onSuccess: (data) => {
      // Clear persisted auth data
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_data");

      // Remove Authorization header
      delete apiClient.defaults.headers.common["Authorization"];

      // Clear all cached queries
      queryClient.clear();

      showSuccess(data.message || "Logged out successfully");
    },
    onError: showError,
  });
};

// ── Admin CRUD hooks ────────────────────────────────────────

export const useGetAllAdmins = () => {
  return useQuery({
    queryKey: ["all-admins"],
    queryFn: async () => {
      const { data } = await apiClient.get("/admin/all");
      return data.data || data;
    },
  });
};

export const useGetAdminById = (id?: string | number) => {
  return useQuery({
    queryKey: ["admin", id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/admin/${id}`);
      return data.data || data;
    },
    enabled: !!id,
  });
};

export const useCreateAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await apiClient.post("/admin/create", payload);
      return data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Admin created successfully");
      queryClient.invalidateQueries({ queryKey: ["all-admins"] });
    },
    onError: showError,
  });
};

export const useDeleteAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string | number) => {
      const { data } = await apiClient.delete(`/admin/${id}`);
      return data;
    },
    onSuccess: (data) => {
      showSuccess(data.message || "Admin deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["all-admins"] });
    },
    onError: showError,
  });
};
