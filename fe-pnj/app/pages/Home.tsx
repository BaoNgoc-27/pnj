import { useEffect } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser } from "~/lib/auth";
import { getDefaultPathForRole } from "~/lib/permissions";

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    // Với SPA mode (ssr: false), window luôn tồn tại, không có hydration issue
    const token = window.localStorage.getItem("pnj_token");
    const user = getCurrentUser();
    if (token && user) {
      navigate(getDefaultPathForRole(user.role), { replace: true });
    } else {
      navigate("/auth/login", { replace: true });
    }
  }, []); // Chỉ chạy 1 lần khi mount - KHÔNG đưa navigate vào deps

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand" />
      <p className="text-sm font-semibold tracking-wider text-slate-400 animate-pulse">
        ĐANG KẾT NỐI HỆ THỐNG PNJ...
      </p>
    </div>
  );
}
