import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { apiFetch } from "~/lib/api";
import { toast } from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";

type ProfileForm = {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
};

export default function ProfilePage() {
  const { user, authChecked } = useAuth();
  
  const [profile, setProfile] = useState<ProfileForm>({
    username: "",
    fullName: "",
    email: "",
    phone: "",
    role: "",
  });
  
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await apiFetch("/users/me");
        if (res && res.data) {
          setProfile({
            username: res.data.username || "",
            fullName: res.data.fullName || "",
            email: res.data.email || "",
            phone: res.data.phone || "",
            role: res.data.role || "",
          });
        }
      } catch (err: any) {
        toast.error("Không thể tải thông tin cá nhân");
      } finally {
        setLoading(false);
      }
    };
    if (authChecked && user) {
      loadProfile();
    }
  }, [authChecked, user]);

  if (!authChecked || !user) {
    return (
      <div className="flex h-screen items-center justify-center text-sm font-semibold text-slate-500">
        Đang tải...
      </div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiFetch("/users/me", {
        method: "PUT",
        body: JSON.stringify({
          fullName: profile.fullName,
          email: profile.email || null,
          phone: profile.phone || null,
        }),
      });
      
      // Update local storage so Header reflects new name
      if (res && res.data) {
        const currentUserStr = window.localStorage.getItem("pnj_user");
        if (currentUserStr) {
          const userObj = JSON.parse(currentUserStr);
          userObj.fullName = res.data.fullName;
          userObj.name = res.data.fullName;
          window.localStorage.setItem("pnj_user", JSON.stringify(userObj));
        }
      }
      
      toast.success("Cập nhật thông tin cá nhân thành công");
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi cập nhật thông tin");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("Mật khẩu mới và xác nhận không khớp");
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error("Mật khẩu mới phải từ 6 ký tự trở lên");
      return;
    }

    setSavingPassword(true);
    try {
      await apiFetch("/users/me/password", {
        method: "PUT",
        body: JSON.stringify({
          oldPassword: passwords.oldPassword,
          newPassword: passwords.newPassword,
        }),
      });
      toast.success("Đổi mật khẩu thành công");
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordForm(false);
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi đổi mật khẩu");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <AppShell
        user={user}
        title="Hồ sơ cá nhân"
        subtitle="Quản lý thông tin tài khoản và bảo mật"
        actions={
          <button
            type="button"
            onClick={() => setShowPasswordForm(true)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
          >
            Thay đổi mật khẩu
          </button>
        }
      >
        <div className="max-w-xl mx-auto space-y-6">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Đang tải thông tin...</div>
          ) : (
            <div className="space-y-6">
              
              {/* Thông tin cá nhân */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Thông tin cá nhân</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Tên đăng nhập (Username)</label>
                  <input
                    type="text"
                    disabled
                    value={profile.username}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm bg-slate-50 text-slate-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-500">Chức vụ (Role)</label>
                  <input
                    type="text"
                    disabled
                    value={
                      profile.role === "ADMIN" ? "Quản trị viên" :
                      profile.role === "MANAGER" ? "Quản lý chi nhánh" :
                      profile.role === "STAFF" ? "Nhân viên bán hàng" : profile.role
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm bg-slate-50 text-slate-500 outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Họ và Tên *</label>
                  <input
                    type="text"
                    required
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Số điện thoại</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand transition"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand/90 transition disabled:opacity-50"
                  >
                    {savingProfile ? "Đang lưu..." : "Cập nhật hồ sơ"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>

    {/* Đổi mật khẩu Modal */}
    {showPasswordForm && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Đổi mật khẩu</h3>
            <button 
              onClick={() => setShowPasswordForm(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500">Mật khẩu hiện tại *</label>
              <div className="relative mt-1.5">
                <input
                  type={showOld ? "text" : "password"}
                  required
                  value={passwords.oldPassword}
                  onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 pr-10 text-sm outline-none focus:border-brand transition"
                />
                <button
                  type="button"
                  onClick={() => setShowOld(!showOld)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                >
                  {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">Mật khẩu mới *</label>
              <div className="relative mt-1.5">
                <input
                  type={showNew ? "text" : "password"}
                  required
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 pr-10 text-sm outline-none focus:border-brand transition"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500">Xác nhận mật khẩu mới *</label>
              <div className="relative mt-1.5">
                <input
                  type={showConfirm ? "text" : "password"}
                  required
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2 pr-10 text-sm outline-none focus:border-brand transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-4 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowPasswordForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90 transition disabled:opacity-50"
              >
                {savingPassword ? "Đang xử lý..." : "Xác nhận đổi mật khẩu"}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    </>
  );
}
