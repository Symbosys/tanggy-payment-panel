import React, { createContext, useContext, useState } from "react";

type UserRole = "ADMIN" | "SUB_ADMIN";

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  permissions: string[];
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

// Default permissions for each role
const rolePermissions = {
  ADMIN: [
    "dashboard",
    "users",
    "vendors",
    "delivery-partners",
    "orders",
    "payments",
    "products",
    "categories",
    "sub-categories",
    "reviews",
    "notifications",
    "settings",
    "admin-management",
    "logs",
    "support",
  ],
  SUB_ADMIN: [
    "dashboard",
    "users",
    "vendors",
    "orders",
    "products",
    "reviews",
  ],
};

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>("ADMIN");

  const permissions = rolePermissions[role];

  return (
    <RoleContext.Provider value={{ role, setRole, permissions }}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within RoleProvider");
  }
  return context;
};
