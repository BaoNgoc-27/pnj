import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { apiFetch } from "~/lib/api";
import { canManageBranches } from "~/lib/permissions";
import AccessDenied from "~/components/auth/AccessDenied";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import MapLocationPicker from "~/components/ui/MapLocationPicker";

import type { Branch } from "~/types/branch";

export default function BranchesPage() {
  const { user, authChecked } = useAuth();
  const isAdmin = user ? canManageBranches(user.role) : false;

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Selected Branch for Map / details focus
  const [focusedBranchCode, setFocusedBranchCode] = useState<string>("PNJ-SG");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form Fields
  const [branchCode, setBranchCode] = useState("");
  const [branchName, setBranchName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [active, setActive] = useState(true);
  const [mapPosition, setMapPosition] = useState<{lat: number; lng: number} | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadBranches = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/branches?page=${currentPage}&size=${pageSize}`);
      if (res && res.data && res.data.content) {
        setBranches(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
        if (res.data.content.length > 0 && !focusedBranchCode) {
          setFocusedBranchCode(res.data.content[0].branchCode);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể tải danh sách chi nhánh.");
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isAdmin) loadBranches();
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

  const openCreateModal = async () => {
    setModalMode("create");
    setSelectedId(null);
    try {
      const res = await apiFetch("/branches/next-code");
      setBranchCode(res.data || "");
    } catch (err) {
      setBranchCode("");
    }
    setBranchName("");
    setAddress("");
    setPhone("");
    setActive(true);
    setMapPosition(null);
    setModalOpen(true);
  };

  const openEditModal = (b: Branch) => {
    setModalMode("edit");
    setSelectedId(b.id);
    setBranchCode(b.branchCode);
    setBranchName(b.branchName);
    setAddress(b.address || "");
    setPhone(b.phone || "");
    setActive(b.active ?? true);
    setMapPosition(b.latitude && b.longitude ? { lat: b.latitude, lng: b.longitude } : null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName) return;

    setSubmitting(true);
    try {
      const payload = { 
        branchCode, 
        branchName, 
        address, 
        phone, 
        active,
        latitude: mapPosition?.lat || null,
        longitude: mapPosition?.lng || null
      };

      if (modalMode === "create") {
        await apiFetch("/branches", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else if (modalMode === "edit" && selectedId) {
        await apiFetch(`/branches/${selectedId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      loadBranches();
    } catch (err: any) {
      alert(err.message || "Không thể lưu thông tin chi nhánh");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/branches/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      loadBranches();
    } catch (err: any) {
      alert(err.message || "Không thể xóa chi nhánh đã có dữ liệu nhân sự hoặc giao dịch");
    } finally {
      setDeleting(false);
    }
  };

  // Focused Branch Map Coordinate
  const getFocusedBranchPosition = () => {
    const b = branches.find(b => b.branchCode === focusedBranchCode);
    if (b && b.latitude && b.longitude) {
      return { lat: b.latitude, lng: b.longitude };
    }
    return null;
  };

  return (
    <AppShell
      user={user}
      title="Quản lý chi nhánh"
      subtitle="Giám sát bản đồ địa điểm và hoạt động của chuỗi cửa hàng PNJ"
      actions={
        isAdmin ? (
          <button
            onClick={openCreateModal}
            type="button"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 transition shadow"
          >
            + Thêm chi nhánh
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
          Đang đồng bộ chi nhánh PNJ...
        </div>
      ) : (
        <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* Left Column: Branch Cards */}
          <div className="space-y-4">
            {branches.map((b) => (
              <div
                key={b.id}
                onClick={() => setFocusedBranchCode(b.branchCode)}
                className={`rounded-2xl border p-5 shadow-sm transition cursor-pointer hover:shadow-md ${
                  focusedBranchCode === b.branchCode
                    ? "border-brand bg-brand/5 ring-1 ring-brand"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-base font-bold text-slate-800">
                      {b.branchName}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{b.address || "Chưa cập nhật địa chỉ"}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      b.active !== false
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {b.active !== false ? "Hoạt động" : "Bảo trì"}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-xs text-slate-600 sm:grid-cols-3 border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-slate-400 font-semibold">Mã chi nhánh</p>
                    <p className="font-bold text-brand mt-0.5">{b.branchCode}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Hotline liên hệ</p>
                    <p className="font-semibold text-slate-700 mt-0.5">{b.phone || "Chưa nhập"}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Quản lý vùng</p>
                    <p className="font-semibold text-slate-700 mt-0.5">Nhân viên Admin</p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="mt-4 flex justify-end gap-2 border-t border-slate-50 pt-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(b);
                      }}
                      type="button"
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand transition"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(b);
                      }}
                      type="button"
                      className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            ))}
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200 mt-2">
                <div className="text-xs text-slate-500 font-semibold">
                  Hiển thị trang {currentPage + 1} / {totalPages}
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

          {/* Right Column: Dynamic Leaflet/OSM map */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Bản đồ chi nhánh tương tác</p>
                <p className="text-xs text-slate-500">
                  Hiển thị vị trí thực tế của {focusedBranchCode} trên OpenStreetMap
                </p>
              </div>
              <span className="text-xs font-bold text-brand bg-brand/10 px-3 py-1 rounded-full">
                {focusedBranchCode}
              </span>
            </div>
            
            <div className="relative h-[400px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <MapLocationPicker 
                position={getFocusedBranchPosition()} 
                onChange={() => {}} 
                readonly={true} 
              />
            </div>
            <div className="mt-3 text-[10px] text-slate-400 text-center">
              * Bản đồ tương tác sử dụng nền tảng dữ liệu mở toàn cầu OpenStreetMap.
            </div>
          </div>
        </section>
      )}

      {/* Modern Dialog/Modal for Branch Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100">
            <h3 className="text-lg font-bold text-brand mb-1">
              {modalMode === "create" ? "Thêm chi nhánh mới" : "Chỉnh sửa chi nhánh"}
            </h3>
            <p className="text-xs text-slate-500 mb-4 font-semibold">Điền đầy đủ thông tin địa chỉ, hotline</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Mã chi nhánh</label>
                  <input
                    type="text"
                    disabled={true}
                    value={branchCode}
                    placeholder="Tự động sinh bởi hệ thống"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand disabled:bg-slate-100 disabled:text-slate-500 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Hotline liên hệ</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ví dụ: 028 3821 6868"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Tên chi nhánh *</label>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="Ví dụ: PNJ Sài Gòn Center"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1.5 block">Vị trí bản đồ (Nhập địa chỉ hoặc ghim trên map) *</label>
                <MapLocationPicker
                  position={mapPosition}
                  onChange={(pos, text) => {
                    setMapPosition(pos);
                    if (text) setAddress(text);
                  }}
                  addressText={address}
                  onAddressTextChange={(text) => setAddress(text)}
                />
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  id="branch-active"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <label htmlFor="branch-active" className="text-xs font-semibold text-slate-600">
                  Chi nhánh đang trong trạng thái hoạt động trực tuyến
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
        title="Xóa chi nhánh"
        message={`Bạn có chắc chắn muốn xóa chi nhánh "${deleteTarget?.branchName}"? Thao tác này sẽ thất bại nếu chi nhánh đã có dữ liệu giao dịch.`}
        confirmLabel={deleting ? "Đang xóa..." : "Xóa chi nhánh"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
