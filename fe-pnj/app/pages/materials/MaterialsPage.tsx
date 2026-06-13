import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { canManageCatalog } from "~/lib/permissions";
import { apiFetch } from "~/lib/api";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import AccessDenied from "~/components/auth/AccessDenied";
import { toast } from "react-hot-toast";
import type { Material } from "~/types/material";

type FormState = {
  materialCode: string;
  materialName: string;
  type: "MATERIAL" | "PURITY" | "COLOR" | "GOLD_AGE";
  description: string;
  active: boolean;
};

const INIT_FORM: FormState = {
  materialCode: "",
  materialName: "",
  type: "MATERIAL",
  description: "",
  active: true,
};

export default function MaterialsPage() {
  const { user, authChecked } = useAuth();
  const isEditable = user ? canManageCatalog(user.role) : false;

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;
  
  // Filter state
  const [filterType, setFilterType] = useState<string>("ALL");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState<FormState>(INIT_FORM);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<Material | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const typeParam = filterType !== "ALL" ? `&type=${filterType}` : "";
      const res = await apiFetch(`/materials?page=${currentPage}&size=${pageSize}${typeParam}`);
      if (res?.data?.content) {
        setMaterials(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể tải danh sách chất liệu từ máy chủ.");
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isEditable) loadData();
  }, [user, isEditable, currentPage, filterType]);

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
      const res = await apiFetch("/materials/next-code");
      setForm({
        ...INIT_FORM,
        materialCode: res.data || "",
      });
    } catch (err) {
      setForm({
        ...INIT_FORM,
        materialCode: "",
      });
    }
    setModalOpen(true);
  };

  const openEditModal = (m: Material) => {
    setModalMode("edit");
    setSelectedId(m.id);
    setForm({
      materialCode: m.materialCode,
      materialName: m.materialName,
      type: m.type,
      description: m.description || "",
      active: m.active ?? true,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        materialCode: form.materialCode,
        materialName: form.materialName,
        type: form.type,
        description: form.description,
        active: form.active,
      };

      if (modalMode === "create") {
        await apiFetch("/materials", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else if (modalMode === "edit" && selectedId) {
        await apiFetch(`/materials/${selectedId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      loadData();
      toast.success(modalMode === "create" ? "Thêm chất liệu thành công!" : "Cập nhật thành công!");
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi lưu chất liệu");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/materials/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      loadData();
      toast.success("Xóa chất liệu thành công!");
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa chất liệu đã được gắn với sản phẩm");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      user={user}
      title="Quản lý chất liệu"
      subtitle="Danh mục chất liệu trang sức: vàng, bạc, bạch kim và độ tinh khiết"
      actions={
        isEditable ? (
          <button
            onClick={openCreateModal}
            type="button"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/80 transition shadow"
          >
            + Thêm chất liệu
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
          Đang tải danh sách chất liệu...
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50/50">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Chi tiết vật tư</p>
              </div>
              
              <div className="h-8 w-px bg-slate-200 mx-2"></div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Lọc theo loại:</span>
                <select
                  value={filterType}
                  onChange={(e) => {
                    setFilterType(e.target.value);
                    setCurrentPage(0);
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-brand"
                >
                  <option value="ALL">Tất cả thuộc tính</option>
                  <option value="MATERIAL">Chất liệu (Material)</option>
                  <option value="COLOR">Màu sắc (Color)</option>
                  <option value="PURITY">Độ tinh khiết (Purity)</option>
                  <option value="GOLD_AGE">Tuổi vàng (Gold Age)</option>
                </select>
              </div>
            </div>
            <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
              Tổng số: {totalElements} mục
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Mã chất liệu</th>
                  <th className="px-5 py-3">Tên thuộc tính</th>
                  <th className="px-5 py-3">Loại thuộc tính</th>
                  <th className="px-5 py-3">Mô tả</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  {isEditable && <th className="px-5 py-3 text-right">Hành động</th>}
                </tr>
              </thead>
              <tbody>
                {materials.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                      Chưa có chất liệu nào được đăng ký
                    </td>
                  </tr>
                ) : (
                  materials.map((m) => (
                    <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                      <td className="px-5 py-4 text-xs font-bold text-brand">{m.materialCode}</td>
                      <td className="px-5 py-4 font-semibold text-slate-700">{m.materialName}</td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-600">
                        {m.type === "MATERIAL" && "Chất liệu gốc"}
                        {m.type === "PURITY" && "Độ tinh khiết"}
                        {m.type === "COLOR" && "Màu sắc"}
                        {m.type === "GOLD_AGE" && "Tuổi vàng"}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 max-w-xs truncate">
                        {m.description || "(Chưa nhập mô tả)"}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          m.active !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                          {m.active !== false ? "Kích hoạt" : "Ẩn"}
                        </span>
                      </td>
                      {isEditable && (
                        <td className="px-5 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(m)}
                              type="button"
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand transition"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => setDeleteTarget(m)}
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
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200">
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
      )}

      {/* Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-brand mb-1">
              {modalMode === "create" ? "Thêm chất liệu mới" : "Chỉnh sửa chất liệu"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Nhập thông tin chất liệu vàng, bạc, bạch kim...
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-2 block">Loại thuộc tính *</label>
                <div className="flex gap-4">
                  {([
                    { label: "Chất liệu gốc", value: "MATERIAL" },
                    { label: "Độ tinh khiết", value: "PURITY" },
                    { label: "Màu sắc", value: "COLOR" },
                    { label: "Tuổi vàng", value: "GOLD_AGE" },
                  ] as const).map((opt) => (
                    <label key={opt.value} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="material_type"
                        value={opt.value}
                        checked={form.type === opt.value}
                        onChange={(e) => setForm({ ...form, type: e.target.value as any })}
                        className="text-brand focus:ring-brand"
                      />
                      <span className="text-sm text-slate-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Mã thuộc tính (Tự động sinh)</label>
                  <input
                    type="text"
                    disabled
                    value={form.materialCode}
                    onChange={(e) => setForm({ ...form, materialCode: e.target.value.toUpperCase() })}
                    placeholder="Đang tải mã..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Giá trị / Tên *</label>
                  <input
                    type="text"
                    required
                    value={form.materialName}
                    onChange={(e) => setForm({ ...form, materialName: e.target.value })}
                    placeholder={
                      form.type === "MATERIAL" ? "Ví dụ: Vàng, Bạc, Bạch Kim..." :
                      form.type === "PURITY" ? "Ví dụ: SI1, VS2..." :
                      form.type === "COLOR" ? "Ví dụ: Trắng, Hồng..." :
                      "Ví dụ: 10K, 14K, 18K..."
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Mô tả</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Chi tiết mô tả chất liệu, ứng dụng..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand h-20 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="mat-active"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <label htmlFor="mat-active" className="text-xs font-semibold text-slate-600">
                  Cho phép sử dụng chất liệu này trong sản phẩm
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
        title="Xóa chất liệu"
        message={`Bạn có chắc chắn muốn xóa chất liệu "${deleteTarget?.materialName}"? Thao tác này sẽ thất bại nếu chất liệu đang được gắn với sản phẩm.`}
        confirmLabel={deleting ? "Đang xóa..." : "Xóa chất liệu"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
