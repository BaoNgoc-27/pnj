import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import AuthLayout from "~/components/layout/AuthLayout";
import { apiFetch } from "~/lib/api";
import type { Role } from "~/lib/permissions";

type BranchOpt = {
  id: string;
  branchCode: string;
  branchName: string;
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>("SALE_STAFF");
  const [branchId, setBranchId] = useState("");
  const [branches, setBranches] = useState<BranchOpt[]>([]);

  const [loading, setLoading] = useState(false);
  const [fetchingBranches, setFetchingBranches] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadBranches() {
      setFetchingBranches(true);
      try {
        const res = await apiFetch("/branches/list");
        if (res && Array.isArray(res.data)) {
          setBranches(res.data);
          if (res.data.length > 0) {
            setBranchId(res.data[0].id);
          }
        }
      } catch (err: any) {
        console.error("Failed to load branches", err);
        setBranches([]);
        setBranchId("");
        setError("Không thể tải danh sách chi nhánh từ máy chủ");
      } finally {
        setFetchingBranches(false);
      }
    }
    loadBranches();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username || !fullName || !password) {
      setError("Vui lòng điền đầy đủ các thông tin bắt buộc (*)");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        username,
        password,
        fullName,
        email: email || null,
        phone: phone || null,
        role,
        branchId: role !== "ADMIN" ? branchId : null,
      };

      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess("Đăng ký tài khoản thành công! Đang chuyển hướng đăng nhập...");
      setTimeout(() => {
        navigate("/auth/login");
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể hoàn tất đăng ký tài khoản");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Đăng ký tài khoản"
      subtitle="Tạo tài khoản nhân viên mới cho chuỗi cửa hàng PNJ"
      footer={{
        label: "Đã có tài khoản?",
        linkLabel: "Đăng nhập",
        linkTo: "/auth/login",
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-700">
            {success}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-500">Họ và tên *</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nguyen Van A"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-500">Tên đăng nhập *</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Mật khẩu *</label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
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
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-500">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@pnj.vn"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Số điện thoại</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0987654321"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-500">Vai trò</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="SALE_STAFF">Nhân viên bán hàng (SALE_STAFF)</option>
              <option value="PRODUCT_MANAGER">Quản lý kho hàng (PRODUCT_MANAGER)</option>
              <option value="ADMIN">Quản trị viên hệ thống (ADMIN)</option>
            </select>
          </div>

          {role !== "ADMIN" && (
            <div>
              <label className="text-xs font-semibold text-slate-500">Chi nhánh làm việc</label>
              <select
                disabled={fetchingBranches}
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.branchName} ({b.branchCode})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand/80 transition disabled:bg-slate-400"
        >
          {loading ? "Đang xử lý..." : "Đăng ký tài khoản"}
        </button>
      </form>
    </AuthLayout>
  );
}
