import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { canAccessInventory, canManageInventory } from "~/lib/permissions";
import { apiFetch } from "~/lib/api";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import AccessDenied from "~/components/auth/AccessDenied";
import type { Inventory } from "~/types/inventory";

type BranchOpt = { id: string; branchCode: string; branchName: string };
type ProductOpt = { id: string; productCode: string; productName: string };

type FormState = {
  productId: string;
  branchId: string;
  quantity: number;
  minQuantity: number;
};

const INIT_FORM: FormState = {
  productId: "",
  branchId: "",
  quantity: 0,
  minQuantity: 5,
};

export default function InventoryPage() {
  const { user, authChecked } = useAuth();
  const canViewInventory = user ? canAccessInventory(user.role) : false;
  const isEditable = user ? canManageInventory(user.role) : false;

  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [branches, setBranches] = useState<BranchOpt[]>([]);
  const [products, setProducts] = useState<ProductOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Filter
  const [filterBranch, setFilterBranch] = useState("ALL");
  const [filterLowStock, setFilterLowStock] = useState(false);

  // Modal (upsert)
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>(INIT_FORM);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, branchRes, prodRes] = await Promise.all([
        apiFetch(`/inventories?page=${currentPage}&size=${pageSize}`),
        apiFetch("/branches/list"),
        apiFetch("/products/list"),
      ]);
      if (invRes?.data?.content) {
        setInventories(invRes.data.content);
        setTotalPages(invRes.data.totalPages);
        setTotalElements(invRes.data.totalElements);
      }
      if (branchRes?.data) setBranches(branchRes.data);
      if (prodRes?.data) {
        const flattenedVariants: ProductOpt[] = [];
        prodRes.data.forEach((p: any) => {
          if (p.variants && p.variants.length > 0) {
            p.variants.forEach((v: any) => {
              flattenedVariants.push({
                id: v.id,
                productCode: v.skuCode,
                productName: `${p.productName} - Size: ${v.size}`
              });
            });
          }
        });
        setProducts(flattenedVariants);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể tải dữ liệu tồn kho từ máy chủ.");
      setInventories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && canViewInventory) loadData();
  }, [user, canViewInventory, currentPage]);

  if (!authChecked || !user) {
    return (
      <div className="flex h-screen items-center justify-center text-sm font-semibold text-slate-500">
        Đang tải...
      </div>
    );
  }

  if (!canViewInventory) {
    return <AccessDenied user={user} />;
  }

  const openUpsertModal = (inv?: Inventory) => {
    if (inv) {
      setForm({
        productId: inv.productId,
        branchId: inv.branchId,
        quantity: inv.quantity,
        minQuantity: inv.minQuantity,
      });
    } else {
      setForm({
        productId: products.length > 0 ? products[0].id : "",
        branchId: branches.length > 0 ? branches[0].id : "",
        quantity: 0,
        minQuantity: 5,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId || !form.branchId) return;

    setSubmitting(true);
    try {
      await apiFetch("/inventories", {
        method: "PUT",
        body: JSON.stringify({
          productId: form.productId,
          branchId: form.branchId,
          quantity: form.quantity,
          minQuantity: form.minQuantity,
        }),
      });
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(err.message || "Không thể cập nhật tồn kho");
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered list (client-side filter on current page)
  const filtered = inventories.filter((inv) => {
    const matchBranch = filterBranch === "ALL" || inv.branchId === filterBranch;
    const matchLowStock = !filterLowStock || inv.lowStock;
    return matchBranch && matchLowStock;
  });

  const lowStockCount = totalElements > 0 && inventories.length > 0 ? inventories.filter((i) => i.lowStock).length : 0;

  return (
    <AppShell
      user={user}
      title="Quản lý tồn kho"
      subtitle="Theo dõi số lượng hàng tồn theo từng chi nhánh, cảnh báo sắp hết hàng"
      actions={
        isEditable ? (
          <button
            type="button"
            onClick={() => openUpsertModal()}
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/80 transition shadow"
          >
            Cập nhật tồn kho
          </button>
        ) : null
      }
    >
      {error && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      {/* KPI Row */}
      <section className="grid gap-4 md:grid-cols-3 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tổng bản ghi kho</p>
          <p className="text-2xl font-black text-slate-800 mt-1">{totalElements}</p>
          <p className="text-xs text-slate-500 mt-0.5">Tất cả cặp sản phẩm – chi nhánh</p>
        </div>
        <div className={`rounded-2xl border p-5 shadow-sm ${lowStockCount > 0 ? "border-rose-200 bg-rose-50" : "border-slate-200 bg-white"}`}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sắp hết hàng</p>
          <p className={`text-2xl font-black mt-1 ${lowStockCount > 0 ? "text-rose-700" : "text-emerald-600"}`}>
            {lowStockCount}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Dưới ngưỡng tối thiểu</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Chi nhánh theo dõi</p>
          <p className="text-2xl font-black text-slate-800 mt-1">{branches.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Chi nhánh có dữ liệu kho</p>
        </div>
      </section>

      {/* Filters */}
      <section className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-48 flex-1">
            <span className="text-xs font-semibold text-slate-500">Lọc theo chi nhánh</span>
            <select
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="ALL">Tất cả chi nhánh</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.branchName} ({b.branchCode})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 pb-2">
            <input
              type="checkbox"
              id="low-stock-filter"
              checked={filterLowStock}
              onChange={(e) => setFilterLowStock(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-500 focus:ring-rose-400"
            />
            <label htmlFor="low-stock-filter" className="text-xs font-semibold text-slate-600">
              Chỉ hiện mặt hàng sắp hết
            </label>
          </div>
          <button
            type="button"
            onClick={() => { setFilterBranch("ALL"); setFilterLowStock(false); }}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition pb-2"
          >
            Đặt lại
          </button>
        </div>
      </section>

      {/* Inventory Table */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50/50">
          <div>
            <p className="text-sm font-semibold text-slate-700">Bảng tồn kho chi tiết</p>
            <p className="text-xs text-slate-400 mt-0.5">Trang này hiển thị {filtered.length} / {inventories.length} bản ghi</p>
          </div>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center text-sm font-semibold text-slate-500">
            Đang đồng bộ dữ liệu tồn kho...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Mã SP</th>
                  <th className="px-5 py-3">Tên sản phẩm</th>
                  <th className="px-5 py-3">Chi nhánh</th>
                  <th className="px-5 py-3 text-center">Tồn kho</th>
                  <th className="px-5 py-3 text-center">Ngưỡng tối thiểu</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  {isEditable && <th className="px-5 py-3 text-right">Hành động</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                      Không có dữ liệu tồn kho khớp với điều kiện lọc
                    </td>
                  </tr>
                ) : (
                  filtered.map((inv) => (
                    <tr key={inv.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                      <td className="px-5 py-4 text-xs font-bold text-brand">{inv.productCode}</td>
                      <td className="px-5 py-4 font-semibold text-slate-700">{inv.productName}</td>
                      <td className="px-5 py-4 text-xs text-slate-600 font-semibold">{inv.branchName}</td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          inv.lowStock
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}>
                          {inv.quantity} chiếc
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center text-xs text-slate-500 font-semibold">
                        {inv.minQuantity}
                      </td>
                      <td className="px-5 py-4">
                        {inv.lowStock ? (
                          <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 text-xs font-bold">
                            ⚠ Sắp hết
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold">
                            Đủ hàng
                          </span>
                        )}
                      </td>
                      {isEditable && (
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openUpsertModal(inv)}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand transition"
                          >
                            Cập nhật
                          </button>
                        </td>
                      )}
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
        )}
      </section>

      {/* Upsert Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-brand mb-1">Cập nhật tồn kho</h3>
            <p className="text-xs text-slate-500 mb-4">
              Tạo mới hoặc điều chỉnh số lượng cho cặp sản phẩm – chi nhánh. Hệ thống tự động gộp nếu đã tồn tại.
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500">Sản phẩm *</label>
                <select
                  required
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value="">— Chọn sản phẩm —</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.productName} ({p.productCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Chi nhánh *</label>
                <select
                  required
                  value={form.branchId}
                  onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value="">— Chọn chi nhánh —</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.branchName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Số lượng hiện tại *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Ngưỡng cảnh báo tối thiểu</label>
                  <input
                    type="number"
                    min={0}
                    value={form.minQuantity}
                    onChange={(e) => setForm({ ...form, minQuantity: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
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
                  {submitting ? "Đang lưu..." : "Cập nhật tồn kho"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
