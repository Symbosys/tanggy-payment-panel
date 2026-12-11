import React, { createContext, useContext, useEffect, useState } from "react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  [key: string]: any;
}

interface AuthContextType {
  admin: AdminUser | null;
  token: string | null;
  loading: boolean;
  setAuth: (admin: AdminUser, token: string) => void;
  clearAuth: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, hydrate state from localStorage
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem("admin_token");
      const storedAdmin = localStorage.getItem("admin_data");

      if (storedToken && storedAdmin) {
        setToken(storedToken);
        setAdmin(JSON.parse(storedAdmin));
      }
    } catch {
      // If parsing fails, clear corrupted data
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_data");
    } finally {
      setLoading(false);
    }
  }, []);

  const setAuth = (adminData: AdminUser, tokenStr: string) => {
    setAdmin(adminData);
    setToken(tokenStr);
  };

  const clearAuth = () => {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_data");
  };

  const isAuthenticated = !!token && !!admin;

  return (
    <AuthContext.Provider value={{ admin, token, loading, setAuth, clearAuth, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};