import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { canManageCatalog } from "~/lib/permissions";
import { apiFetch } from "~/lib/api";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import AccessDenied from "~/components/auth/AccessDenied";
import { toast } from "react-hot-toast";
import type { Category } from "~/types/category";

type FormState = {
  categoryCode: string;
  categoryName: string;
  description: string;
  active: boolean;
  parentId: string;
};

const INIT_FORM: FormState = {
  categoryCode: "",
  categoryName: "",
  description: "",
  active: true,
  parentId: "",
};

export default function CategoriesPage() {
  const { user, authChecked } = useAuth();
  const isEditable = user ? canManageCatalog(user.role) : false;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState<FormState>(INIT_FORM);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/categories");
      if (res && res.data) {
        setCategories(res.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể tải danh sách danh mục từ máy chủ.");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isEditable) loadCategories();
  }, [user, isEditable]);

  if (!authChecked || !user) {
    return (
      <div className="flex h-screen items-center justify-center text-sm font-semibold text-slate-500">
        Đang tải...
      </div>
    );
  }

  if (!isEditable) {
    return <AccessDenied user={user} />;
  }

  const openCreateModal = async () => {
    setModalMode("create");
    setSelectedId(null);
    try {
      const res = await apiFetch("/categories/next-code");
      setForm({
        ...INIT_FORM,
        categoryCode: res.data || "",
      });
    } catch (err) {
      setForm({
        ...INIT_FORM,
        categoryCode: "",
      });
    }
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setModalMode("edit");
    setSelectedId(cat.id);
    setForm({
      categoryCode: cat.categoryCode,
      categoryName: cat.categoryName,
      description: cat.description || "",
      active: cat.active ?? true,
      parentId: cat.parentId || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryCode || !form.categoryName) return;

    setSubmitting(true);
    try {
      const payload = {
        categoryCode: form.categoryCode,
        categoryName: form.categoryName,
        description: form.description,
        active: form.active,
        parentId: form.parentId || null,
      };

      if (modalMode === "create") {
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else if (modalMode === "edit" && selectedId) {
        await apiFetch(`/categories/${selectedId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      loadCategories();
      toast.success(modalMode === "create" ? "Thêm danh mục thành công!" : "Cập nhật thành công!");
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi lưu danh mục");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/categories/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      loadCategories();
      toast.success("Xóa danh mục thành công!");
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa danh mục đã chứa sản phẩm");
    } finally {
      setDeleting(false);
    }
  };

  // Build a tree/sorted flat list
  const sortedCategories: Category[] = [];
  const roots = categories.filter((c) => !c.parentId);
  roots.forEach((root) => {
    sortedCategories.push(root);
    const children = categories.filter((c) => c.parentId === root.id);
    sortedCategories.push(...children);
  });

  const rootCategories = roots;
  const childCategories = categories.filter((c) => !!c.parentId);

  return (
    <AppShell
      user={user}
      title="Quản lý danh mục"
      subtitle="Quản lý phân loại sản phẩm trang sức PNJ (hỗ trợ phân cấp cha – con)"
      actions={
        isEditable ? (
          <button
            onClick={openCreateModal}
            type="button"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/80 transition shadow"
          >
            + Thêm danh mục
          </button>
        ) : null
      }
    >
      {error && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm font-semibold text-slate-500">
          Đang đồng bộ danh mục...
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50/50">
            <div>
              <p className="text-sm font-semibold text-slate-700">Danh mục sản phẩm</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {rootCategories.length} danh mục cha · {childCategories.length} danh mục con
              </p>
            </div>
            <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
              Tổng: {categories.length} phân loại
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Mã danh mục</th>
                  <th className="px-5 py-3">Tên phân loại</th>
                  <th className="px-5 py-3">Danh mục cha</th>
                  <th className="px-5 py-3">Danh mục con</th>
                  <th className="px-5 py-3">Mô tả</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  {isEditable && <th className="px-5 py-3 text-right">Hành động</th>}
                </tr>
              </thead>
              <tbody>
                {sortedCategories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                      Chưa có danh mục nào được đăng ký
                    </td>
                  </tr>
                ) : (
                  sortedCategories.map((cat) => (
                    <tr key={cat.id} className={`border-t hover:bg-slate-50/50 transition ${cat.parentId ? "bg-slate-50/30 border-slate-50" : "border-slate-100"}`}>
                      <td className="px-5 py-4 text-xs font-bold text-brand">
                        {cat.categoryCode}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {cat.parentId && (
                          <span className="mr-1.5 text-slate-300">└</span>
                        )}
                        {cat.categoryName}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {cat.parentName ? (
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                            {cat.parentName}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {cat.children && cat.children.length > 0 ? (
                          <span className="bg-brand/10 text-brand px-2 py-0.5 rounded-full font-semibold">
                            {cat.children.length} danh mục
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 max-w-xs truncate">
                        {cat.description || "(Chưa nhập mô tả)"}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          cat.active !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                          {cat.active !== false ? "Kích hoạt" : "Ẩn"}
                        </span>
                      </td>
                      {isEditable && (
                        <td className="px-5 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(cat)}
                              type="button"
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand transition"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => setDeleteTarget(cat)}
                              type="button"
                              className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-brand mb-1">
              {modalMode === "create" ? "Thêm danh mục mới" : "Chỉnh sửa danh mục"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Nhập đầy đủ thông tin bên dưới</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Mã danh mục *</label>
                  <input
                    type="text"
                    required
                    disabled
                    placeholder="Mã sinh tự động"
                    value={form.categoryCode}
                    onChange={(e) => setForm({ ...form, categoryCode: e.target.value.toUpperCase() })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none bg-slate-50 text-slate-500 font-semibold cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Danh mục cha</label>
                  <select
                    value={form.parentId}
                    onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">— Danh mục gốc —</option>
                    {categories
                      .filter((c) => !c.parentId && c.id !== selectedId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.categoryName}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Tên phân loại *</label>
                <input
                  type="text"
                  required
                  value={form.categoryName}
                  onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                  placeholder="Ví dụ: Nhẫn Kim Cương PNJ"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Mô tả</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Chi tiết mô tả nhóm sản phẩm..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand h-20 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="cat-active"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <label htmlFor="cat-active" className="text-xs font-semibold text-slate-600">
                  Kích hoạt trạng thái hoạt động công khai
                </label>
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
        title="Xóa danh mục"
        message={`Bạn có chắc chắn muốn xóa danh mục "${deleteTarget?.categoryName}"? Hành động này không thể hoàn tác nếu danh mục chưa có sản phẩm.`}
        confirmLabel={deleting ? "Đang xóa..." : "Xóa danh mục"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
