import { useState } from "react";
import { NavLink } from "react-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FolderOpen,
  Layers,
  Store,
  Receipt,
  TrendingUp,
  Users,
  ChevronDown,
  Warehouse,
} from "lucide-react";
import {
  canAccessDashboard,
  canAccessInventory,
  canAccessInvoices,
  canAccessReports,
  canManageBranches,
  canManageCatalog,
  canManageInventory,
  canManageProducts,
  canManageUsers,
} from "~/lib/permissions";
import type { User } from "~/lib/auth";

type NavItem = {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  visible?: boolean;
  submenu?: Array<{ label: string; path: string; icon: React.ComponentType<{ className?: string }> }>;
};

type SidebarProps = {
  user: User;
};

const buildNavItems = (role: User["role"]): NavItem[] => [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    visible: canAccessDashboard(role),
  },
  {
    label: "Quản lý sản phẩm",
    path: "/products",
    icon: Package,
    visible: canManageProducts(role) || canManageCatalog(role),
    submenu: [
      {
        label: "Sản phẩm",
        path: "/products",
        icon: ShoppingCart,
      },
      {
        label: "Danh mục",
        path: "/categories",
        icon: FolderOpen,
      },
      {
        label: "Chất liệu",
        path: "/materials",
        icon: Layers,
      },
    ],
  },
  {
    label: "Kho hàng",
    path: "/inventory",
    icon: Warehouse,
    visible: canAccessInventory(role),
  },
  {
    label: "Chi nhánh",
    path: "/branches",
    icon: Store,
    visible: canManageBranches(role),
  },
  {
    label: "Hóa đơn",
    path: "/invoices",
    icon: Receipt,
    visible: canAccessInvoices(role),
  },
  {
    label: "Doanh thu",
    path: "/revenue",
    icon: TrendingUp,
    visible: canAccessReports(role),
  },
  {
    label: "Nhân viên",
    path: "/users",
    icon: Users,
    visible: canManageUsers(role),
  },
];

export default function Sidebar({ user }: SidebarProps) {
  const items = buildNavItems(user.role).filter(
    (item) => item.visible !== false,
  );
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  return (
    <aside className="bg-brand px-6 py-8 text-white h-full flex flex-col">
      {/* Logo */}
      <div className="flex items-center justify-center mb-8">
        <img
          src="/logo_white.png"
          alt="PNJ Logo"
          className="h-28 w-auto"
        />
      </div>

      {/* Navigation */}
      <nav className="space-y-2 flex-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isExpanded = expandedMenu === item.label;
          const hasSubmenu = item.submenu && item.submenu.length > 0;

          return (
            <div key={item.label}>
              {hasSubmenu ? (
                <button
                  onClick={() =>
                    setExpandedMenu(isExpanded ? null : item.label)
                  }
                  className="group flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition text-white/75 hover:bg-white/10 hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </NavLink>
              )}

              {/* Submenu */}
              {hasSubmenu && isExpanded && item.submenu && (
                <div className="mt-1 ml-4 space-y-1 border-l border-white/20 pl-4">
                  {item.submenu.map((subitem) => {
                    const SubIcon = subitem.icon;
                    return (
                      <NavLink
                        key={subitem.label}
                        to={subitem.path}
                        className={({ isActive }) =>
                          `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                            isActive
                              ? "bg-white/15 text-white"
                              : "text-white/60 hover:bg-white/10 hover:text-white"
                          }`
                        }
                      >
                        <SubIcon className="h-4 w-4" />
                        <span>{subitem.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
