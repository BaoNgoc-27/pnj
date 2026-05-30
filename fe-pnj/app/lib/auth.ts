import type { Role } from "./permissions";

export type User = {
  id: string;
  username: string;
  name: string;
  role: Role;
  branch: string;
  branchId?: string | null;
};

export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null;

  const userStr = window.localStorage.getItem("pnj_user");
  if (!userStr) return null;

  try {
    const u = JSON.parse(userStr);
    const role = (u.role || window.localStorage.getItem("pnj_role")) as Role | undefined;
    if (!u.id || !u.username || !role) return null;

    return {
      id: String(u.id),
      username: String(u.username),
      name: u.fullName || u.name || "",
      role,
      branch: u.branchName || "",
      branchId: u.branchId || null,
    };
  } catch (e) {
    return null;
  }
};

export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("pnj_token");
};

export const logout = () => {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("pnj_token");
    window.localStorage.removeItem("pnj_user");
    window.localStorage.removeItem("pnj_role");
  }
};
