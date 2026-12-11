import axios from "axios";

const API_BASE_URL = "http://localhost:4000/api/v1/tanggy";
// const API_BASE_URL = "https://api.tanggy.in/api/v1/tanggy";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// ── Request interceptor ─────────────────────────────────────
// Attach the token from localStorage on every request automatically.
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("admin_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ── Response interceptor ────────────────────────────────────
// If any API response is 401 Unauthorized, clear auth and redirect to login.
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("/admin/login")
        ) {
            // Clear persisted auth data
            localStorage.removeItem("admin_token");
            localStorage.removeItem("admin_data");

            // Remove Authorization header
            delete apiClient.defaults.headers.common["Authorization"];

            // Redirect to login page (only if not already there)
            if (window.location.pathname !== "/auth") {
                window.location.href = "/auth";
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;
