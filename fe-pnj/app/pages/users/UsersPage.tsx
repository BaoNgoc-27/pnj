import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { apiFetch } from "~/lib/api";
import { useAuth } from "~/lib/useAuth";
import { canManageUsers, ROLE_LABELS } from "~/lib/permissions";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import AccessDenied from "~/components/auth/AccessDenied";
import type { User, UserRole, UserStatus } from "~/types/user";

type Branch = { id: string; branchName: string };

type FormState = {
  username: string;
  password: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  branchId: string;
};

const INIT_FORM: FormState = {
  username: "",
  password: "",
  fullName: "",
  email: "",
  phone: "",
  role: "SALE_STAFF",
  branchId: "",
};

const STATUS_CLASSES: Record<UserStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  INACTIVE: "bg-rose-50 text-rose-700 border border-rose-200",
};

export default function UsersPage() {
  const { user, authChecked } = useAuth();
  const isAdmin = user ? canManageUsers(user.role) : false;

  const [users, setUsers] = useState<User[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState<FormState>(INIT_FORM);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, branchesRes] = await Promise.all([
        apiFetch(`/users?page=${currentPage}&size=${pageSize}`),
        apiFetch("/branches/list"),
      ]);
      if (usersRes?.data?.content) {
        setUsers(usersRes.data.content);
        setTotalPages(usersRes.data.totalPages);
        setTotalElements(usersRes.data.totalElements);
      }
      if (branchesRes?.data) setBranches(branchesRes.data);
    } catch (err: any) {
      console.error(err);
      setError("Không thể tải danh sách nhân viên từ máy chủ");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isAdmin) loadData();
  }, [user, isAdmin, currentPage]);

  if (!authChecked || !user) {
    return (
      <div className="flex h-screen items-center justify-center text-sm font-semibold text-slate-500">
        Đang tải...
      </div>
    );
  }

  if (!isAdmin) {
    return <AccessDenied user={user} />;
  }

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedId(null);
    setForm(INIT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (u: User) => {
    setModalMode("edit");
    setSelectedId(u.id);
    setForm({
      username: u.username,
      password: "", // password không prefill
      fullName: u.fullName,
      email: u.email || "",
      phone: u.phone || "",
      role: u.role,
      branchId: u.branchId || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Record<string, any> = {
        username: form.username,
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        role: form.role,
        branchId: form.branchId || null,
        password: form.password || undefined,
      };

      if (modalMode === "create") {
        if (!form.password) {
          alert("Mật khẩu không được để trống khi tạo mới");
          return;
        }
        await apiFetch("/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else if (modalMode === "edit" && selectedId) {
        await apiFetch(`/users/${selectedId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(err.message || "Đã xảy ra lỗi khi lưu thông tin nhân viên");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/users/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      loadData();
    } catch (err: any) {
      alert(err.message || "Không thể xóa tài khoản nhân viên");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      user={user}
      title="Quản lý nhân viên"
      subtitle="Phân quyền và trạng thái tài khoản hệ thống"
      actions={
        isAdmin ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/80 shadow transition"
          >
            + Thêm nhân viên
          </button>
        ) : null
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50/50">
          <div>
            <p className="text-sm font-semibold text-slate-700">Danh sách nhân viên</p>
            <p className="text-xs text-slate-500">Cập nhật quyền truy cập và điều chuyển công tác</p>
          </div>
          <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
            Tổng: {totalElements} tài khoản
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Tài khoản</th>
                <th className="px-5 py-3">Họ tên & Email</th>
                <th className="px-5 py-3">Chức vụ (Role)</th>
                <th className="px-5 py-3">Chi nhánh</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Đang đồng bộ dữ liệu nhân viên...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Chưa có dữ liệu nhân viên
                  </td>
                </tr>
              ) : (
                users.map((staff) => (
                  <tr key={staff.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                    <td className="px-5 py-4 font-bold text-brand">{staff.username}</td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-700">{staff.fullName}</div>
                      <div className="text-[11px] text-slate-400">
                        {staff.email || staff.phone || "N/A"}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600 font-semibold text-xs">
                      {ROLE_LABELS[staff.role] || staff.role}
                    </td>
                    <td className="px-5 py-4 text-slate-600 text-xs font-semibold">
                      {staff.branchName || "Hệ thống tổng"}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_CLASSES[staff.status] ?? ""}`}>
                        {staff.status === "ACTIVE" ? "Đang làm việc" : "Đã khóa"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(staff)}
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand transition"
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(staff)}
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                            >
                              Xóa
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200 mt-2">
              <div className="text-xs text-slate-500 font-semibold">
                Hiển thị trang {currentPage + 1} / {totalPages} (Tổng {totalElements} bản ghi)
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                >
                  Trước
                </button>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={currentPage >= totalPages - 1}
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-brand mb-1">
              {modalMode === "create" ? "Thêm nhân viên mới" : "Chỉnh sửa thông tin nhân viên"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {modalMode === "edit" ? "Để trống mật khẩu nếu không muốn thay đổi" : "Điền đầy đủ thông tin tài khoản"}
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Tên đăng nhập *</label>
                  <input
                    type="text"
                    required
                    disabled={modalMode === "edit"}
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="Ví dụ: nhanvien01"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">
                    Mật khẩu {modalMode === "create" ? "*" : "(để trống = giữ nguyên)"}
                  </label>
                  <input
                    type="password"
                    required={modalMode === "create"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Ví dụ: nhanvien@pnj.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Số điện thoại</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Ví dụ: 0912345678"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Chức vụ *</label>
                  <select
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="ADMIN">Admin (Toàn quyền)</option>
                    <option value="PRODUCT_MANAGER">Product Manager (Quản lý sản phẩm)</option>
                    <option value="SALE_STAFF">Sale Staff (Nhân viên bán hàng)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Chi nhánh phụ trách</label>
                  <select
                    value={form.branchId}
                    onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">— Không thuộc chi nhánh cố định —</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.branchName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/80 transition disabled:bg-slate-400"
                >
                  {submitting ? "Đang lưu..." : "Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa tài khoản nhân viên"
        message={`Bạn có chắc chắn muốn xóa tài khoản "${deleteTarget?.username}" (${deleteTarget?.fullName})? Hành động này không thể hoàn tác.`}
        confirmLabel={deleting ? "Đang xóa..." : "Xóa tài khoản"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
