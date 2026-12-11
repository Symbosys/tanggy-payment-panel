import { NavLink } from "react-router-dom";
import { useRole } from "@/context/RoleContext";
import {
  LayoutDashboard,
  Users,
  Store,
  Bike,
  ShoppingBag,
  Wallet,
  Package,
  FolderTree,
  Star,
  Bell,
  Settings,
  ShieldCheck,
  ScrollText,
  HeadphonesIcon,
  PackageOpen,
  CreditCard,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuItem {
  title: string;
  icon: any;
  path: string;
  permission: string;
}

const menuItems: MenuItem[] = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/payments/dashboard", permission: "payments" },
  { title: "Wallet", icon: Wallet, path: "/payments/wallet", permission: "payments" },
  { title: "Vendor Payouts", icon: Store, path: "/payments/vendor-payouts", permission: "payments" },
  { title: "Vendor Subscriptions", icon: CreditCard, path: "/payments/vendor-subscriptions", permission: "payments" },
  { title: "Payment Transactions", icon: Layers, path: "/payments/transactions", permission: "payments" },
  { title: "Delivery Payouts", icon: Bike, path: "/payments/delivery-payouts", permission: "payments" },
  { title: "Refund Requests", icon: ScrollText, path: "/payments/refunds", permission: "payments" },
  { title: "Expenses", icon: ShoppingBag, path: "/payments/expenses", permission: "payments" },
];

export const Sidebar = ({ collapsed }: { collapsed: boolean }) => {
  const { permissions } = useRole();

  const filteredMenuItems = menuItems.filter((item) =>
    permissions.includes(item.permission)
  );

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 z-40",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-sidebar-border">
          {collapsed ? (
            <Store className="w-8 h-8 text-sidebar-foreground" />
          ) : (
            <div className="flex items-center gap-2">
              <Store className="w-8 h-8 text-sidebar-foreground" />
              <span className="text-xl font-bold text-sidebar-foreground">Tanggy</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          <ul className="space-y-1">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.title}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-smooth",
                        isActive && "bg-sidebar-primary text-sidebar-primary-foreground",
                        collapsed && "justify-center"
                      )
                    }
                    title={collapsed ? item.title : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <span className="text-sm font-medium">{item.title}</span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
};
