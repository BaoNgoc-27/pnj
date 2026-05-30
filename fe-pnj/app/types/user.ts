export type UserRole = "ADMIN" | "PRODUCT_MANAGER" | "SALE_STAFF";
export type UserStatus = "ACTIVE" | "INACTIVE";

export type User = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  branchId: string;
  branchName: string;
  createdAt: string;
  updatedAt: string;
};
