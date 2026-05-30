import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser } from "./auth";
import type { User } from "./auth";


export function useAuth() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    // Chạy 1 lần sau mount - SPA mode nên window/localStorage luôn available
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setAuthChecked(true);

    if (!currentUser) {
      // Không có token hoặc token hỏng → về trang login
      navigate("/auth/login", { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Dependency array PHẢI rỗng - không đưa navigate vào để tránh loop

  return { user, authChecked };
}
