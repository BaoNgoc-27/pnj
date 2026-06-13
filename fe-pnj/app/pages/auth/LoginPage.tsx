import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout from "~/components/layout/AuthLayout";
import { apiFetch } from "~/lib/api";
import { getDefaultPathForRole } from "~/lib/permissions";
import type { Role } from "~/lib/permissions";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username || !password) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });

      // Backend trả về: { success, message, data: { token, tokenType, refreshToken, user } }
      const payload = res?.data ?? res;
      const token = payload?.token;
      const user = payload?.user;
      const refreshToken = payload?.refreshToken;

      if (!token) {
        throw new Error("Không nhận được token từ máy chủ");
      }
      if (!user || !user.id || !user.username) {
        throw new Error("Dữ liệu người dùng trả về không hợp lệ");
      }

      // Xóa session cũ trước khi lưu mới
      window.localStorage.removeItem("pnj_token");
      window.localStorage.removeItem("pnj_user");
      window.localStorage.removeItem("pnj_role");
      window.localStorage.removeItem("pnj_refresh_token");

      window.localStorage.setItem("pnj_token", token);
      window.localStorage.setItem("pnj_user", JSON.stringify(user));
      if (user.role) {
        window.localStorage.setItem("pnj_role", user.role);
      }
      if (refreshToken) {
        window.localStorage.setItem("pnj_refresh_token", refreshToken);
      }
      navigate(getDefaultPathForRole(user.role as Role));
    } catch (err: any) {
      console.error("[LoginPage] Lỗi đăng nhập:", err);
      setError(err.message || "Tên đăng nhập hoặc mật khẩu không chính xác");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Đăng nhập hệ thống"
      subtitle="Nhập thông tin tài khoản nhân viên PNJ để tiếp tục"
      footer={{
        label: "Chưa có tài khoản?",
        linkLabel: "Đăng ký ngay",
        linkTo: "/auth/register",
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}
        
        <div>
          <label className="text-xs font-semibold text-slate-500">Tên đăng nhập</label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Tên đăng nhập (ví dụ: admin, staff)"
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        
        <div>
          <label className="text-xs font-semibold text-slate-500">Mật khẩu</label>
          <div className="relative mt-2">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 px-4 py-2 pr-10 text-sm outline-none focus:border-brand"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
            >
              {showPassword ? (
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-4.753 4.753m4.753-4.753L3.596 3.039m10.318 10.318L21 21M3 3l18 18"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand/80 transition disabled:bg-slate-400"
        >
          {loading ? "Đang xác thực..." : "Đăng nhập"}
        </button>
      </form>
    </AuthLayout>
  );
}
