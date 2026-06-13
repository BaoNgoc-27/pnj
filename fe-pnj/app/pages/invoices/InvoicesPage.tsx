import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import { useAuth } from "~/lib/useAuth";
import { canCreateInvoice } from "~/lib/permissions";
import { apiFetch } from "~/lib/api";
import { formatCurrency, formatDate } from "~/lib/format";
import StatCard from "~/components/ui/StatCard";
import ConfirmDialog from "~/components/ui/ConfirmDialog";
import type { Invoice, PaymentMethod } from "~/types/invoice";

type ProductOpt = {
  id: string;
  productCode: string;
  productName: string;
  sellingPrice: number;
  totalStock: number;
};

export default function InvoicesPage() {
  const { user, authChecked } = useAuth();
  const isCashier = user ? canCreateInvoice(user.role) : false;

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [products, setProducts] = useState<ProductOpt[]>([]);
  const [allProducts, setAllProducts] = useState<ProductOpt[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;

  // Stats
  const [totalSales, setTotalSales] = useState(0);
  const [invoiceCount, setInvoiceCount] = useState(0);
  const [cancelledCount, setCancelledCount] = useState(0);

  // Create Invoice Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [selectedBranchId, setSelectedBranchId] = useState("");

  // Selected Invoice Items for new invoice
  const [selectedItems, setSelectedItems] = useState<{
    productId: string;
    quantity: number;
    discountAmount: number;
  }[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [loadingBranchProducts, setLoadingBranchProducts] = useState(false);
  const [pdfLoading, setPdfLoading] = useState<string | null>(null);

  // Cancel invoice confirm
  const [cancelTarget, setCancelTarget] = useState<Invoice | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadInvoices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/invoices?page=${currentPage}&size=${pageSize}`);
      if (res && res.data && res.data.content) {
        setInvoices(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);

        // Calculate Stats for current page (can be replaced by API later)
        const list = res.data.content as Invoice[];
        const paidInvoices = list.filter(i => i.status === "PAID");
        const sumSales = paidInvoices.reduce((acc, curr) => acc + (curr.finalAmount ?? curr.totalAmount ?? 0), 0);
        setTotalSales(sumSales);
        setInvoiceCount(paidInvoices.length);
        setCancelledCount(list.filter(i => i.status === "CANCELLED").length);
      }

      // Fetch all products once so branch inventory can reuse product prices.
      const prodRes = await apiFetch("/products/list");
      if (prodRes && prodRes.data) {
        const flattenedVariants: ProductOpt[] = [];
        prodRes.data.forEach((p: any) => {
          if (p.variants && p.variants.length > 0) {
            p.variants.forEach((v: any) => {
              flattenedVariants.push({
                id: v.id,
                productCode: v.skuCode,
                productName: `${p.productName} - Size: ${v.size}`,
                sellingPrice: v.sellingPrice,
                totalStock: v.totalStock
              });
            });
          }
        });
        setAllProducts(flattenedVariants);
      }

      const branchRes = await apiFetch("/branches/list");
      if (branchRes && branchRes.data) {
        setBranches(branchRes.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể tải danh sách hóa đơn từ máy chủ.");
      setInvoices([]);
      setTotalSales(0);
      setInvoiceCount(0);
      setCancelledCount(0);
    } finally {
      setLoading(false);
    }
  };

  const loadProductsForBranch = async (
    branchId: string,
    productSource = allProducts,
  ) => {
    if (!branchId) {
      setProducts([]);
      setSelectedItems([]);
      return;
    }

    setLoadingBranchProducts(true);
    try {
      const invRes = await apiFetch(`/inventories/branch/${branchId}`);
      const availableProducts: ProductOpt[] = (invRes?.data || [])
        .filter((inv: any) => Number(inv.quantity) > 0)
        .map((inv: any) => {
          const productInfo = productSource.find((p) => p.id === inv.productId);
          return {
            id: inv.productId,
            productCode: inv.productCode,
            productName: inv.productName,
            sellingPrice: productInfo?.sellingPrice || 0,
            totalStock: inv.quantity,
          };
        });

      setProducts(availableProducts);
      setSelectedItems(
        availableProducts.length > 0
          ? [{ productId: availableProducts[0].id, quantity: 1, discountAmount: 0 }]
          : [],
      );
    } catch (err: any) {
      console.error(err);
      setProducts([]);
      setSelectedItems([]);
      alert(err.message || "Không thể tải tồn kho của chi nhánh đã chọn");
    } finally {
      setLoadingBranchProducts(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [currentPage]);

  if (!authChecked || !user) {
    return (
      <div className="flex h-screen items-center justify-center text-sm font-semibold text-slate-500">
        Đang tải...
      </div>
    );
  }

  const openRegisterModal = async () => {
    setCustomerName("");
    setCustomerPhone("");
    setDiscountAmount(0);
    setPaymentMethod("CASH");
    const branchId = !user.branchId && branches.length > 0 ? branches[0].id : user.branchId || "";
    setSelectedBranchId(branchId);
    await loadProductsForBranch(branchId);
    setCreateModalOpen(true);
  };

  const handleBranchChange = async (branchId: string) => {
    setSelectedBranchId(branchId);
    await loadProductsForBranch(branchId);
  };

  const addItemRow = () => {
    setSelectedItems([...selectedItems, { productId: products.length > 0 ? products[0].id : "", quantity: 1, discountAmount: 0 }]);
  };

  const removeItemRow = (idx: number) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== idx));
  };

  const updateItemRow = (idx: number, key: string, val: any) => {
    const updated = [...selectedItems];
    updated[idx] = { ...updated[idx], [key]: val };
    setSelectedItems(updated);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0 || !selectedItems[0].productId) {
      alert("Vui lòng thêm ít nhất một sản phẩm");
      return;
    }
    if (!selectedBranchId) {
      alert("Vui lòng chọn chi nhánh xuất hóa đơn");
      return;
    }
    const invalidItem = selectedItems.find((item) => {
      const product = products.find((p) => p.id === item.productId);
      return !product || item.quantity < 1 || item.quantity > product.totalStock;
    });
    if (invalidItem) {
      alert("Vui lòng chọn sản phẩm còn đủ tồn kho tại chi nhánh xuất đơn");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        branchId: selectedBranchId,
        customerName: customerName || "Khách lẻ PNJ",
        customerPhone: customerPhone || null,
        discountAmount,
        paymentMethod,
        items: selectedItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          discountAmount: item.discountAmount,
        })),
      };

      await apiFetch("/invoices", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setCreateModalOpen(false);
      loadInvoices();
    } catch (err: any) {
      alert(err.message || "Không thể tạo hóa đơn bán hàng");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiFetch(`/invoices/${cancelTarget.id}/cancel`, { method: "PATCH" });
      setCancelTarget(null);
      loadInvoices();
    } catch (err: any) {
      alert(err.message || "Không thể hủy hóa đơn");
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadPdf = async (invoice: Invoice) => {
    setPdfLoading(invoice.id);
    try {
      const blob = await apiFetch(`/invoices/${invoice.id}/pdf`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoice.invoiceCode}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message || "Không thể tạo file PDF hóa đơn");
    } finally {
      setPdfLoading(null);
    }
  };

  // Calculate dynamic totals for the order preview
  const getSubtotal = () => {
    return selectedItems.reduce((acc, curr) => {
      const prod = products.find(p => p.id === curr.productId);
      const price = prod ? prod.sellingPrice : 0;
      return acc + (price * curr.quantity);
    }, 0);
  };

  const getItemDiscounts = () => {
    return selectedItems.reduce((acc, curr) => acc + (curr.discountAmount * curr.quantity), 0);
  };

  const getGrandTotal = () => {
    return Math.max(getSubtotal() - getItemDiscounts() - discountAmount, 0);
  };

  return (
    <AppShell
      user={user}
      title="Quản lý hóa đơn"
      subtitle="Giám sát dòng tiền giao dịch, phát hành hóa đơn đỏ và xuất file PDF"
      actions={
        isCashier ? (
          <button
            onClick={openRegisterModal}
            type="button"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/80 transition shadow"
          >
            + Lập hóa đơn bán
          </button>
        ) : null
      }
    >
      {error && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Doanh thu" value={formatCurrency(totalSales)} delta="Từ các giao dịch thành công" tone="positive" />
        <StatCard label="Hóa đơn thành công" value={`${invoiceCount} đơn`} delta="Trên trang này" tone="positive" />
        <StatCard label="Hóa đơn hoàn trả/hủy" value={`${cancelledCount} đơn`} delta="Trên trang này" tone="neutral" />
      </section>

      {/* Invoice Table */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50/50">
          <div>
            <p className="text-sm font-semibold text-slate-700">Lịch sử bán lẻ</p>
            <p className="text-xs text-slate-500">Danh sách hóa đơn được tạo bởi nhân viên bán hàng</p>
          </div>
          <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
            Tổng số: {totalElements} bản ghi
          </span>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center text-sm font-semibold text-slate-500">
            Đang đồng bộ danh sách hóa đơn...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Mã Hóa Đơn</th>
                  <th className="px-5 py-3">Tên Khách Hàng</th>
                  <th className="px-5 py-3">Giá Trị</th>
                  <th className="px-5 py-3">Phương thức</th>
                  <th className="px-5 py-3">Nhân Viên Tạo</th>
                  <th className="px-5 py-3">Trạng Thái</th>
                  <th className="px-5 py-3">Ngày Lập</th>
                  <th className="px-5 py-3 text-right">PDF / Hủy</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                      Chưa có hóa đơn nào được xuất trên hệ thống
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                      <td className="px-5 py-4 text-xs font-bold text-brand">
                        {inv.invoiceCode}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        <div>{inv.customerName}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{inv.customerPhone || "Không có SĐT"}</div>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-800">
                        {formatCurrency(inv.finalAmount ?? inv.totalAmount)}
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-500">
                        {inv.paymentMethod}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <div>{inv.saleStaffName}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">{inv.branchName}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${inv.status === "PAID"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : inv.status === "DRAFT"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}>
                          {inv.status === "PAID" ? "Đã thanh toán" : inv.status === "DRAFT" ? "Bản nháp" : "Hủy đơn"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">
                        {formatDate(inv.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleDownloadPdf(inv)}
                            disabled={pdfLoading === inv.id}
                            type="button"
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-brand hover:bg-brand/5 transition disabled:opacity-50"
                          >
                            {pdfLoading === inv.id ? "Đang xuất..." : "Tải PDF"}
                          </button>
                          {inv.status === "PAID" && (
                            <button
                              onClick={() => setCancelTarget(inv)}
                              type="button"
                              className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                            >
                              Hủy
                            </button>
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
        )}
      </section>

      {/* Register/Create Invoice Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-brand mb-1">Xuất hóa đơn bán lẻ trang sức</h3>
            <p className="text-xs text-slate-500 mb-4 font-semibold">Bán hàng, trừ tồn kho tự động và ghi nhận doanh số tức thời</p>

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Tên khách hàng</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nhập tên khách hàng (mặc định: Khách lẻ)"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Số điện thoại</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ví dụ: 0912345678"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Chi nhánh xuất đơn *</label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => handleBranchChange(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    {branches.map((b: any) => (
                      <option key={b.id} value={b.id}>{b.branchName}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items Section */}
              <div className="border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-brand">Danh sách vật phẩm bán lẻ *</span>
                  <button
                    type="button"
                    onClick={addItemRow}
                    disabled={products.length === 0 || loadingBranchProducts}
                    className="text-xs font-bold text-brand hover:text-brand/80 flex items-center gap-1 disabled:text-slate-400"
                  >
                    + Thêm dòng sản phẩm
                  </button>
                </div>

                {loadingBranchProducts && (
                  <div className="rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-500">
                    Đang tải danh sách sản phẩm còn tồn tại chi nhánh...
                  </div>
                )}

                {!loadingBranchProducts && products.length === 0 && (
                  <div className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-700 border border-amber-200">
                    Chi nhánh này chưa có sản phẩm còn tồn kho để lập hóa đơn.
                  </div>
                )}

                <div className="space-y-2 max-h-50 overflow-y-auto pr-1">
                  {selectedItems.map((item, idx) => {
                    const matchedProd = products.find(p => p.id === item.productId);
                    const stock = matchedProd ? matchedProd.totalStock : 0;
                    const price = matchedProd ? matchedProd.sellingPrice : 0;

                    return (
                      <div key={idx} className="flex gap-2 items-center bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <div className="flex-1 min-w-50">
                          <select
                            value={item.productId}
                            onChange={(e) => updateItemRow(idx, "productId", e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs outline-none bg-white focus:border-brand"
                          >
                            <option value="">-- Chọn sản phẩm trang sức --</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.productName} ({p.productCode}) - {formatCurrency(p.sellingPrice)} - Tồn {p.totalStock}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="w-20">
                          <input
                            type="number"
                            min="1"
                            max={stock}
                            value={item.quantity}
                            onChange={(e) => updateItemRow(idx, "quantity", Number(e.target.value))}
                            placeholder="Số lượng"
                            className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs text-center outline-none bg-white focus:border-brand"
                          />
                        </div>

                        <div className="w-32">
                          <input
                            type="number"
                            value={item.discountAmount}
                            onChange={(e) => updateItemRow(idx, "discountAmount", Number(e.target.value))}
                            placeholder="Khấu trừ đơn (VNĐ)"
                            className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs text-right outline-none bg-white focus:border-brand"
                          />
                        </div>

                        <div className="text-[10px] text-slate-400 w-16 text-center font-semibold">
                          Tồn: {stock} sp
                        </div>

                        {selectedItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            className="text-rose-600 hover:text-rose-800 font-bold text-sm px-1.5"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Details */}
              <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-100 pt-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Phương thức thanh toán *</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="CASH">Tiền mặt (CASH)</option>
                    <option value="BANK_TRANSFER">Chuyển khoản (BANK_TRANSFER)</option>
                    <option value="CARD">Quẹt thẻ ngân hàng (CARD)</option>
                    <option value="E_WALLET">Ví điện tử Momo/VNPAY (E_WALLET)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500">Giảm giá hóa đơn (VNĐ)</label>
                  <input
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value))}
                    placeholder="Nhập giá trị khấu trừ chung"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
                  />
                </div>
              </div>

              {/* Totals Summary Preview */}
              <div className="bg-brand/5 p-4 rounded-2xl border border-brand/10 text-slate-700 flex justify-between items-center mt-3">
                <div className="text-xs font-semibold space-y-1">
                  <div>Giá tạm tính: <span className="font-bold text-slate-800">{formatCurrency(getSubtotal())}</span></div>
                  <div>Trừ chiết khấu dòng: <span className="font-bold text-rose-600">-{formatCurrency(getItemDiscounts())}</span></div>
                  <div>Trừ giảm giá chung: <span className="font-bold text-rose-600">-{formatCurrency(discountAmount)}</span></div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-semibold">TỔNG THANH TOÁN THỰC THU</div>
                  <div className="text-xl font-black text-brand">{formatCurrency(getGrandTotal())}</div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting || loadingBranchProducts || products.length === 0}
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand/80 transition disabled:bg-slate-400"
                >
                  {submitting ? "Đang tạo hóa đơn..." : "Xuất hóa đơn"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Invoice Confirm Dialog */}
      <ConfirmDialog
        open={!!cancelTarget}
        title="Hủy hóa đơn"
        message={`Bạn có chắc chắn muốn hủy hóa đơn ${cancelTarget?.invoiceCode}? Kho hàng sẽ được hoàn trả tự động.`}
        confirmLabel={cancelling ? "Đang hủy..." : "Xác nhận hủy"}
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </AppShell>
  );
}
