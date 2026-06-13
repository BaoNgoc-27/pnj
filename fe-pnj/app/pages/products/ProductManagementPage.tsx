import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { canManageProducts } from "~/lib/permissions";
import { apiFetch } from "~/lib/api";
import { formatCurrency, formatDate } from "~/lib/format";
import StatCard from "~/components/ui/StatCard";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import AccessDenied from "~/components/auth/AccessDenied";
import { toast } from "react-hot-toast";
import type { Product, ProductStatus } from "~/types/product";

type CategoryOpt = {
  id: string;
  categoryName: string;
};

type MaterialOpt = {
  id: string;
  materialName: string;
  type: string;
};

export default function ProductManagementPage() {
  const { user, authChecked } = useAuth();
  const isEditable = user ? canManageProducts(user.role) : false;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [materials, setMaterials] = useState<MaterialOpt[]>([]);
  const [purities, setPurities] = useState<MaterialOpt[]>([]);
  const [colors, setColors] = useState<MaterialOpt[]>([]);
  const [goldAges, setGoldAges] = useState<MaterialOpt[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");
  const [selectedMat, setSelectedMat] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  // Modal Dialog Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form Fields
  const [productCode, setProductCode] = useState("");
  const [productName, setProductName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [purityId, setPurityId] = useState("");
  const [colorId, setColorId] = useState("");
  const [goldAgeId, setGoldAgeId] = useState("");
  const [gender, setGender] = useState("UNISEX");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProductStatus>("ACTIVE");
  const [variants, setVariants] = useState<any[]>([]);
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirm (product)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Detail state
  const [detailTarget, setDetailTarget] = useState<Product | null>(null);

  // Delete confirm (image)
  const [deleteImageId, setDeleteImageId] = useState<string | null>(null);
  const [deletingImage, setDeletingImage] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const prodRes = await apiFetch(`/products?page=${currentPage}&size=${pageSize}`);
      if (prodRes && prodRes.data && prodRes.data.content) {
        setProducts(prodRes.data.content);
        setTotalPages(prodRes.data.totalPages);
        setTotalElements(prodRes.data.totalElements);
      }

      const catRes = await apiFetch("/categories");
      if (catRes && catRes.data) {
        setCategories(catRes.data);
        if (catRes.data.length > 0 && !categoryId) {
          setCategoryId(catRes.data[0].id);
        }
      }

      const matRes = await apiFetch("/materials/list?type=MATERIAL");
      if (matRes && matRes.data) setMaterials(matRes.data);

      const purRes = await apiFetch("/materials/list?type=PURITY");
      if (purRes && purRes.data) setPurities(purRes.data);

      const colRes = await apiFetch("/materials/list?type=COLOR");
      if (colRes && colRes.data) setColors(colRes.data);

      const goldRes = await apiFetch("/materials/list?type=GOLD_AGE");
      if (goldRes && goldRes.data) setGoldAges(goldRes.data);
    } catch (err: any) {
      console.error(err);
      setError("Không thể đồng bộ dữ liệu từ máy chủ.");
      setProducts([]);
      setCategories([]);
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isEditable) loadData();
  }, [user, isEditable, currentPage]);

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
    
    let defaultCode = "";
    try {
      const res = await apiFetch("/products/next-code");
      defaultCode = res.data;
    } catch (e) {
      defaultCode = `PRD${Date.now().toString().slice(-6)}`;
    }

    setProductCode(defaultCode);
    setProductName("");
    setCategoryId("");
    setMaterialId("");
    setPurityId("");
    setColorId("");
    setGoldAgeId("");
    setGender("UNISEX");
    setDescription("");
    setStatus("ACTIVE");
    setVariants([{
      skuCode: defaultCode + "-1",
      size: "12",
      weight: 1.0,
      weightUnit: "Chỉ",
      importPrice: 0,
      sellingPrice: 0,
      discountPrice: null,
      totalStock: 0
    }]);
    setImageFiles(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setModalMode("edit");
    setSelectedId(p.id);
    setProductCode(p.productCode);
    setProductName(p.productName);
    setCategoryId(p.categoryId);
    setMaterialId(p.materialId || "");
    setPurityId(p.purityId || "");
    setColorId(p.colorId || "");
    setGoldAgeId(p.goldAgeId || "");
    setGender(p.gender || "UNISEX");
    setDescription(p.description || "");
    setStatus(p.status || "ACTIVE");
    setVariants(p.variants && p.variants.length > 0 ? p.variants : [{
      skuCode: p.productCode + "-1",
      size: "12",
      weight: 1.0,
      weightUnit: "Chỉ",
      importPrice: 0,
      sellingPrice: 0,
      discountPrice: null,
      totalStock: 0
    }]);
    setImageFiles(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !categoryId) return;

    setSubmitting(true);
    try {
      const payload = {
        productCode,
        productName,
        categoryId,
        materialId: materialId || null,
        purityId: purityId || null,
        colorId: colorId || null,
        goldAgeId: goldAgeId || null,
        gender,
        description,
        status,
        variants,
      };

      let targetId = selectedId;
      if (modalMode === "create") {
        const createRes = await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        targetId = createRes.data.id;
      } else if (modalMode === "edit" && selectedId) {
        await apiFetch(`/products/${selectedId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }

      if (imageFiles && imageFiles.length > 0 && targetId) {
        const uploadPromises = Array.from(imageFiles).map((file, i) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("mainImage", i === 0 ? "true" : "false");

          return apiFetch(`/products/${targetId}/images`, {
            method: "POST",
            body: formData,
          });
        });

        await Promise.all(uploadPromises);
      }

      setModalOpen(false);
      loadData();
      toast.success(modalMode === "create" ? "Thêm sản phẩm thành công!" : "Cập nhật thành công!");
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi lưu sản phẩm");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/products/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      loadData();
      toast.success("Xóa sản phẩm thành công!");
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa sản phẩm đã có hóa đơn hoặc tồn kho liên quan");
    } finally {
      setDeleting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !selectedId) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mainImage", "false");

    setUploadingImage(true);
    try {
      await apiFetch(`/products/${selectedId}/images`, {
        method: "POST",
        body: formData,
      });
      await loadData();
      toast.success("Tải ảnh thành công!");
    } catch (err: any) {
      toast.error(err.message || "Lỗi tải ảnh");
    } finally {
      setUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleImageDeleteConfirm = async () => {
    if (!selectedId || !deleteImageId) return;
    setDeletingImage(true);
    try {
      await apiFetch(`/products/${selectedId}/images/${deleteImageId}`, { method: "DELETE" });
      setDeleteImageId(null);
      await loadData();
      toast.success("Xóa ảnh thành công!");
    } catch (err: any) {
      toast.error(err.message || "Không thể xóa ảnh này");
    } finally {
      setDeletingImage(false);
    }
  };

  // Search and Filter Logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.productCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCat === "ALL" || p.categoryId === selectedCat;
    const matchesMat = selectedMat === "ALL" || String(p.materialId) === selectedMat;
    const matchesStatus = selectedStatus === "ALL" || p.status === selectedStatus;

    return matchesSearch && matchesCat && matchesMat && matchesStatus;
  });

  const lowStockCount = products.filter(p => (p.totalStock ?? 0) <= 5).length;
  const activeProductsCount = products.filter(p => p.status === "ACTIVE").length;

  const currentlyEditedProduct = products.find(p => p.id === selectedId);

  return (
    <AppShell
      user={user}
      title="Quản lý sản phẩm"
      subtitle="Theo dõi sản lượng hàng hóa, giá bán và chất liệu theo chi nhánh"
      actions={
        isEditable ? (
          <button
            onClick={openCreateModal}
            type="button"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/80 transition shadow"
          >
            + Thêm sản phẩm
          </button>
        ) : null
      }
    >
      {error && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tổng mặt hàng" value={`${totalElements} dòng`} delta="Trong hệ thống" tone="neutral" />
        <StatCard label="Sản phẩm đang bán" value={`${activeProductsCount} sp`} delta="Sẵn sàng xuất đơn" tone="positive" />
        <StatCard label="Sắp hết hàng (≤ 5)" value={`${lowStockCount} sp`} delta="Cần bổ sung kho" tone={lowStockCount > 0 ? "warning" : "positive"} />
        <StatCard label="Nhóm phân loại" value={`${categories.length} danh mục`} delta="Phân loại hệ thống" tone="neutral" />
      </section>

      {/* Filters Card */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-55">
            <span className="text-xs font-semibold text-slate-500">Tìm kiếm sản phẩm</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập mã sản phẩm, tên trang sức..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
            />
          </div>

          <div className="min-w-37.5">
            <span className="text-xs font-semibold text-slate-500">Danh mục</span>
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="ALL">Tất cả</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.categoryName}</option>
              ))}
            </select>
          </div>

          <div className="min-w-37.5">
            <span className="text-xs font-semibold text-slate-500">Chất liệu</span>
            <select
              value={selectedMat}
              onChange={(e) => setSelectedMat(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="ALL">Tất cả</option>
              {materials.map(m => (
                <option key={m.id} value={String(m.id)}>{m.materialName}</option>
              ))}
            </select>
          </div>

          <div className="min-w-37.5">
            <span className="text-xs font-semibold text-slate-500">Trạng thái</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="ALL">Tất cả</option>
              <option value="ACTIVE">Kích hoạt</option>
              <option value="DRAFT">Nháp</option>
              <option value="DISCONTINUED">Ngừng kinh doanh</option>
              <option value="OUT_OF_STOCK">Hết hàng</option>
            </select>
          </div>

          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCat("ALL");
              setSelectedMat("ALL");
              setSelectedStatus("ALL");
            }}
            type="button"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      </section>

      {/* Product List Table */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex h-48 items-center justify-center text-sm font-semibold text-slate-500">
            Đang đồng bộ danh sách sản phẩm...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Mã SP</th>
                  <th className="px-5 py-3">Ảnh</th>
                  <th className="px-5 py-3">Tên sản phẩm</th>
                  <th className="px-5 py-3">Danh mục</th>
                  <th className="px-5 py-3 text-right">Giá bán lẻ</th>
                  <th className="px-5 py-3 text-center">Tồn kho</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  {isEditable && <th className="px-5 py-3 text-right">Hành động</th>}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                      Không tìm thấy sản phẩm nào khớp với điều kiện lọc
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                      <td className="px-5 py-4 text-xs font-bold text-brand">
                        {p.productCode}
                      </td>
                      <td className="px-5 py-4">
                        {p.images && p.images.length > 0 ? (
                          <img src={p.images[0].imageUrl} alt="img" className="w-12 h-12 rounded-md object-cover bg-slate-100 border border-slate-200" />
                        ) : (
                          <div className="w-12 h-12 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] text-slate-400">N/A</div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-700">{p.productName}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Chất liệu: {[p.materialName, p.purityName, p.colorName, p.goldAgeName].filter(Boolean).join(" - ")}
                          {p.variants && p.variants.length > 0 && (
                            <span> | Size: {p.variants.map(v => v.size).join(", ")}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600 font-semibold">{p.categoryName}</td>
                      <td className="px-5 py-4 text-right font-bold text-slate-800">
                        {p.variants && p.variants.length > 0 ? (
                          p.variants[0].discountPrice ? (
                            <div>
                              <span className="text-xs text-rose-600 block">{formatCurrency(p.variants[0].discountPrice)}</span>
                              <span className="text-[10px] text-slate-400 line-through font-normal">{formatCurrency(p.variants[0].sellingPrice)}</span>
                            </div>
                          ) : (
                            formatCurrency(p.variants[0].sellingPrice)
                          )
                        ) : "N/A"}
                        {p.variants && p.variants.length > 1 && <div className="text-[9px] text-slate-400 font-normal mt-0.5">({p.variants.length} biến thể)</div>}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${(p.totalStock ?? 0) <= 5
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-slate-100 text-slate-700"
                          }`}>
                          {p.totalStock ?? 0} chiếc
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : p.status === "DRAFT"
                            ? "bg-slate-50 text-slate-500 border border-slate-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}>
                          {p.status === "ACTIVE" ? "Kích hoạt" : p.status === "DRAFT" ? "Nháp" : p.status === "OUT_OF_STOCK" ? "Hết hàng" : "Ngừng KD"}
                        </span>
                      </td>
                      {isEditable && (
                        <td className="px-5 py-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => setDetailTarget(p)}
                              type="button"
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-sky-600 hover:bg-sky-50 transition"
                            >
                              Xem
                            </button>
                            <button
                              onClick={() => openEditModal(p)}
                              type="button"
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand transition"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => setDeleteTarget(p)}
                              type="button"
                              className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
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
        )}
      </section>

      {/* Product Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-brand mb-1">
              {modalMode === "create" ? "Thêm sản phẩm mới" : "Chỉnh sửa sản phẩm"}
            </h3>
            <p className="text-xs text-slate-500 mb-4 font-semibold">Vui lòng điền chi tiết quy cách, chất liệu vàng và giá thành</p>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Product Edit Modal Image Upload Section */}
              {modalMode === "edit" && currentlyEditedProduct && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Hình ảnh sản phẩm</h4>

                  <div className="flex flex-wrap gap-3 mb-3">
                    {currentlyEditedProduct.images?.map(img => (
                      <div key={img.id} className="relative group w-20 h-20">
                        <img src={img.imageUrl} alt="img" className="w-full h-full object-cover rounded-lg border border-slate-200" />
                        <button
                          type="button"
                          onClick={() => setDeleteImageId(img.id)}
                          className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow-sm"
                        >
                          ✕
                        </button>
                        {img.mainImage && (
                          <span className="absolute bottom-0 left-0 right-0 bg-brand text-white text-[9px] text-center rounded-b-lg py-0.5 font-semibold">Ảnh chính</span>
                        )}
                      </div>
                    ))}
                    {(!currentlyEditedProduct.images || currentlyEditedProduct.images.length === 0) && (
                      <div className="text-xs text-slate-400 italic">Chưa có ảnh nào</div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold px-3 py-1.5 bg-white border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition">
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                      {uploadingImage ? "Đang tải lên..." : "Tải ảnh lên"}
                    </label>
                  </div>
                </div>
              )}


              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Mã sản phẩm (Tự động sinh nếu để trống)</label>
                  <input
                    type="text"
                    disabled
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value.toUpperCase())}
                    placeholder="Đang tải mã..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Tên trang sức *</label>
                  <input
                    type="text"
                    required
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Ví dụ: Nhẫn đính hôn vàng 18k"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Thuộc danh mục *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border  border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.categoryName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Chất liệu gốc</label>
                  <select
                    value={materialId}
                    onChange={(e) => setMaterialId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">— Không chọn —</option>
                    {materials.map(m => (
                      <option key={m.id} value={String(m.id)}>{m.materialName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Độ tinh khiết</label>
                  <select
                    value={purityId}
                    onChange={(e) => setPurityId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">— Không chọn —</option>
                    {purities.map(m => (
                      <option key={m.id} value={String(m.id)}>{m.materialName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Màu sắc</label>
                  <select
                    value={colorId}
                    onChange={(e) => setColorId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">— Không chọn —</option>
                    {colors.map(m => (
                      <option key={m.id} value={String(m.id)}>{m.materialName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Tuổi vàng</label>
                  <select
                    value={goldAgeId}
                    onChange={(e) => setGoldAgeId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">— Không chọn —</option>
                    {goldAges.map(m => (
                      <option key={m.id} value={String(m.id)}>{m.materialName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-slate-500">Biến thể (Size / Trọng lượng) *</label>
                  <button
                    type="button"
                    onClick={() => setVariants([...variants, { skuCode: `${productCode}-${variants.length + 1}`, size: "", weight: 0, weightUnit: "Chỉ", importPrice: 0, sellingPrice: 0, discountPrice: null, totalStock: 0 }])}
                    className="text-[10px] bg-brand text-white px-2 py-1 rounded"
                  >
                    + Thêm size
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500">
                        <th className="p-2 font-semibold">Mã SKU</th>
                        <th className="p-2 font-semibold w-16">Size</th>
                        <th className="p-2 font-semibold w-20">TLượng</th>
                        <th className="p-2 font-semibold w-16">Đ.Vị</th>
                        <th className="p-2 font-semibold">Giá nhập</th>
                        <th className="p-2 font-semibold">Giá bán</th>
                        <th className="p-2 font-semibold w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {variants.map((v, idx) => (
                        <tr key={idx} className="border-b border-slate-100">
                          <td className="p-1">
                            <input type="text" required value={v.skuCode} onChange={e => { const nv = [...variants]; nv[idx].skuCode = e.target.value; setVariants(nv); }} className="w-full border p-1 rounded" />
                          </td>
                          <td className="p-1">
                            <input type="text" required value={v.size} onChange={e => { const nv = [...variants]; nv[idx].size = e.target.value; setVariants(nv); }} className="w-full border p-1 rounded" />
                          </td>
                          <td className="p-1">
                            <input type="number" step="0.01" required value={v.weight} onChange={e => { const nv = [...variants]; nv[idx].weight = Number(e.target.value); setVariants(nv); }} className="w-full border p-1 rounded" />
                          </td>
                          <td className="p-1">
                            <input type="text" value={v.weightUnit} onChange={e => { const nv = [...variants]; nv[idx].weightUnit = e.target.value; setVariants(nv); }} className="w-full border p-1 rounded" />
                          </td>
                          <td className="p-1">
                            <input type="number" required value={v.importPrice} onChange={e => { const nv = [...variants]; nv[idx].importPrice = Number(e.target.value); setVariants(nv); }} className="w-full border p-1 rounded" />
                          </td>
                          <td className="p-1">
                            <input type="number" required value={v.sellingPrice} onChange={e => { const nv = [...variants]; nv[idx].sellingPrice = Number(e.target.value); setVariants(nv); }} className="w-full border p-1 rounded" />
                          </td>
                          <td className="p-1 text-center">
                            {variants.length > 1 && (
                              <button type="button" onClick={() => setVariants(variants.filter((_, i) => i !== idx))} className="text-rose-500 font-bold">X</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Mô tả sản phẩm</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand h-20 resize-none"
                  placeholder="Nhập chi tiết mô tả trang sức..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Trạng thái *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="ACTIVE">Kích hoạt (Đang kinh doanh)</option>
                    <option value="DRAFT">Lưu nháp (Chưa bán)</option>
                    <option value="OUT_OF_STOCK">Hết hàng (Tạm ngưng)</option>
                    <option value="INACTIVE">Ngừng kinh doanh</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500">Ảnh sản phẩm (Chọn nhiều)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setImageFiles(e.target.files)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand/10 file:text-brand hover:file:bg-brand/20 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Ảnh đầu tiên sẽ là ảnh đại diện. Có thể chọn nhiều ảnh cùng lúc.</p>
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
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark transition disabled:bg-slate-400"
                >
                  {submitting ? "Đang lưu..." : "Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa sản phẩm"
        message={`Bạn có chắc chắn muốn xóa sản phẩm "${deleteTarget?.productName}" (${deleteTarget?.productCode})? Thao tác này sẽ thất bại nếu sản phẩm đã có hóa đơn.`}
        confirmLabel={deleting ? "Đang xóa..." : "Xóa sản phẩm"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Delete Image Confirm */}
      <ConfirmDialog
        open={!!deleteImageId}
        title="Xóa ảnh sản phẩm"
        message="Bạn có chắc chắn muốn xóa ảnh này khỏi Cloudinary? Thao tác này không thể hoàn tác."
        confirmLabel={deletingImage ? "Đang xóa..." : "Xóa ảnh"}
        onConfirm={handleImageDeleteConfirm}
        onCancel={() => setDeleteImageId(null)}
      />

      {/* Product Detail Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-4xl rounded-2xl bg-white shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h3 className="text-lg font-bold text-brand">Chi tiết sản phẩm</h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">{detailTarget.productCode} - {detailTarget.productName}</p>
              </div>
              <button onClick={() => setDetailTarget(null)} className="text-slate-400 hover:text-slate-600 font-bold text-xl px-2">&times;</button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid md:grid-cols-[200px_1fr] gap-6 mb-6">
                <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 flex flex-col gap-4 max-h-[400px] overflow-y-auto">
                  {detailTarget.images && detailTarget.images.length > 0 ? (
                    <>
                      <div className="aspect-square rounded-xl overflow-hidden border border-slate-200">
                        <img src={detailTarget.images[0].imageUrl} alt="Ảnh SP" className="w-full h-full object-cover" />
                      </div>
                      {detailTarget.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-2">
                          {detailTarget.images.slice(1).map((img) => (
                            <div key={img.id} className="aspect-square rounded-lg overflow-hidden border border-slate-200">
                              <img src={img.imageUrl} alt="Ảnh SP" className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="aspect-square flex items-center justify-center text-slate-300 text-3xl font-light">Mẫu</div>
                  )}
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">Tên sản phẩm</span>
                      <p className="text-sm font-bold text-slate-800">{detailTarget.productName}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">Mã sản phẩm</span>
                      <p className="text-sm font-bold text-brand">{detailTarget.productCode}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">Danh mục</span>
                      <span className="inline-block px-2.5 py-0.5 bg-brand/10 text-brand rounded-full text-xs font-bold">{detailTarget.categoryName || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">Giới tính</span>
                      <p className="text-sm font-semibold text-slate-700">{detailTarget.gender === "UNISEX" ? "Unisex" : detailTarget.gender === "MALE" ? "Nam" : "Nữ"}</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Chất liệu cấu tạo</span>
                      <p className="text-xs font-semibold text-slate-700">{detailTarget.materialName || "---"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Màu sắc</span>
                      <p className="text-xs font-semibold text-slate-700">{detailTarget.colorName || "---"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Độ tinh khiết</span>
                      <p className="text-xs font-semibold text-slate-700">{detailTarget.purityName || "---"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tuổi vàng</span>
                      <p className="text-xs font-semibold text-slate-700">{detailTarget.goldAgeName || "---"}</p>
                    </div>
                  </div>
                  
                  {detailTarget.description && (
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block mb-1">Mô tả</span>
                      <p className="text-xs text-slate-600 bg-slate-50/50 p-3 rounded-xl border border-slate-100">{detailTarget.description}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-700 mb-3 border-b border-slate-100 pb-2">Danh sách biến thể (Sizes & Giá)</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">Mã SKU</th>
                        <th className="px-4 py-2">Size</th>
                        <th className="px-4 py-2">Trọng lượng</th>
                        <th className="px-4 py-2 text-right">Giá nhập</th>
                        <th className="px-4 py-2 text-right">Giá bán lẻ</th>
                        <th className="px-4 py-2 text-center">Tồn kho</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailTarget.variants?.map((v, i) => (
                        <tr key={i} className="border-t border-slate-100 hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-semibold text-brand">{v.skuCode}</td>
                          <td className="px-4 py-2.5 font-bold text-slate-700">{v.size}</td>
                          <td className="px-4 py-2.5 text-slate-600">{v.weight} {v.weightUnit}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-slate-500">{formatCurrency(v.importPrice)}</td>
                          <td className="px-4 py-2.5 text-right font-bold text-slate-800">
                            {v.discountPrice ? (
                              <div>
                                <span className="text-rose-600">{formatCurrency(v.discountPrice)}</span>
                                <span className="text-[9px] text-slate-400 line-through block">{formatCurrency(v.sellingPrice)}</span>
                              </div>
                            ) : (
                              formatCurrency(v.sellingPrice)
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${(v.totalStock ?? 0) <= 5 ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                              {v.totalStock ?? 0}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {(!detailTarget.variants || detailTarget.variants.length === 0) && (
                        <tr>
                          <td colSpan={6} className="px-4 py-4 text-center text-slate-400 font-semibold">Chưa có biến thể nào</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
