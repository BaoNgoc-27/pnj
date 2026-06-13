import type { UserRole } from "~/types/user";

export type Role = UserRole;

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  PRODUCT_MANAGER: "Product Manager",
  SALE_STAFF: "Sale Staff",
};

export const canManageProducts = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER";

export const canManageCatalog = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER";

export const canManageInventory = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER";

export const canAccessInventory = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER" || role === "SALE_STAFF";

export const canAccessReports = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER";

export const canAccessDashboard = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER";

export const canManageUsers = (role: Role) => role === "ADMIN";

export const canManageBranches = (role: Role) => role === "ADMIN";

export const canCreateInvoice = (role: Role) =>
  role === "ADMIN" || role === "SALE_STAFF";

export const canAccessInvoices = (role: Role) =>
  role === "ADMIN" || role === "PRODUCT_MANAGER" || role === "SALE_STAFF";

export const getDefaultPathForRole = (role: Role) =>
  canAccessDashboard(role) ? "/dashboard" : "/invoices";
