import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import RevenueLineChart from "~/components/charts/RevenueLineChart";
import StatCard from "~/components/ui/StatCard";
import { formatCurrency } from "~/lib/format";
import { useAuth } from "~/lib/useAuth";
import { apiFetch } from "~/lib/api";
import type { Product } from "~/types/product";
import type { Branch } from "~/types/branch";
import type { RevenueRecord } from "~/types/revenue";

type SummaryStat = {
  totalInvoices: number;
  totalProductsSold: number;
  totalRevenue: number;
  totalDiscount: number;
  netRevenue: number;
};

type TopSellingResponse = {
  productName: string;
  totalQuantity: number;
};

export default function DashboardPage() {
  const { user, authChecked } = useAuth();

  const [stats, setStats] = useState<SummaryStat>({
    totalInvoices: 0,
    totalProductsSold: 0,
    totalRevenue: 0,
    totalDiscount: 0,
    netRevenue: 0,
  });
  
  const [topProducts, setTopProducts] = useState<TopSellingResponse[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }
    const safeUser = user;

    async function loadDashboardData() {
      setLoading(true);
      setError(null);
      try {
        const branchId = safeUser.role !== "ADMIN" ? safeUser.branchId : "";
        const queryParams = branchId ? `?branchId=${branchId}` : "";
        
        // 1. Fetch Summary Stats
        const summaryRes = await apiFetch(`/statistics/summary${queryParams}`);
        if (summaryRes && summaryRes.data) {
          setStats({
            totalInvoices: summaryRes.data.totalInvoices || 0,
            totalProductsSold: summaryRes.data.totalProductsSold || 0,
            totalRevenue: summaryRes.data.totalRevenue || 0,
            totalDiscount: summaryRes.data.totalDiscount || 0,
            netRevenue: summaryRes.data.netRevenue || 0,
          });
        }

        // 2. Fetch Top Selling
        const topRes = await apiFetch("/statistics/top-selling?limit=4");
        if (topRes && topRes.data) {
          setTopProducts(topRes.data);
        }

        // 3. Fetch Products & Filter Low Stock
        const productsRes = await apiFetch("/products/list");
        if (productsRes && productsRes.data) {
          const rawProducts: Product[] = productsRes.data;
          setLowStockProducts(rawProducts.filter((p) => (p.totalStock ?? 0) <= 5));
        }

        // 4. Fetch Branches
        const branchesRes = await apiFetch("/branches/list");
        if (branchesRes?.data) {
          setBranches(branchesRes.data);
        }

        // 5. Fetch Invoices & Group by Month for Chart
        const invoicesRes = await apiFetch("/invoices");
        if (invoicesRes && invoicesRes.data) {
          const invoicesList = (invoicesRes.data.content || []) as any[];
          
          // Group by Month
          const monthlyData: Record<string, { revenue: number; orders: number }> = {};
          
          invoicesList.forEach((inv) => {
            if (inv.status === "PAID") {
              const date = new Date(inv.createdAt);
              const key = `Tháng ${date.getMonth() + 1}`;
              if (!monthlyData[key]) {
                monthlyData[key] = { revenue: 0, orders: 0 };
              }
              monthlyData[key].revenue += inv.finalAmount || inv.totalAmount || 0;
              monthlyData[key].orders += 1;
            }
          });

          // Sort months chronologically if possible, or just build list
          const formattedRevenue: RevenueRecord[] = Object.entries(monthlyData).map(([month, val]) => ({
            month,
            revenue: val.revenue,
            orders: val.orders,
            margin: 0.43, // Seeded general margin ratio
          }));

          // Sort by month number
          formattedRevenue.sort((a, b) => {
            const numA = parseInt(a.month.replace("Tháng ", ""));
            const numB = parseInt(b.month.replace("Tháng ", ""));
            return numA - numB;
          });

          setRevenueData(formattedRevenue);
        }
      } catch (err: any) {
        console.error("Error loading dashboard data", err);
        setError("Không thể đồng bộ dữ liệu từ máy chủ.");
        
        setStats({
          totalInvoices: 0,
          totalProductsSold: 0,
          totalRevenue: 0,
          totalDiscount: 0,
          netRevenue: 0,
        });
        setRevenueData([]);
        setTopProducts([]);
        setBranches([]);
        setLowStockProducts([]);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [user?.role, user?.branchId]);

  // Chưa kiểm tra auth hoặc đang redirect
  if (!authChecked || !user) {
    return (
      <div className="flex h-screen items-center justify-center text-sm font-semibold text-slate-500">
        Đang tải...
      </div>
    );
  }

  return (
    <AppShell
      user={user}
      title="Tổng quan hoạt động"
      
    >
      {error && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm font-semibold text-slate-500">
          Đang đồng bộ dữ liệu PNJ...
        </div>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard 
              label="Doanh thu thuần" 
              value={formatCurrency(stats.netRevenue)} 
              delta="+15.4%" 
              tone="positive" 
            />
            <StatCard 
              label="Số đơn hàng (PAID)" 
              value={`${stats.totalInvoices} đơn`} 
              delta={`+${stats.totalInvoices}`} 
              tone="positive" 
            />
            <StatCard 
              label="Đã bán ra" 
              value={`${stats.totalProductsSold} sp`} 
              delta="Đã xuất kho" 
              tone="positive" 
            />
            <StatCard 
              label="Sản phẩm sắp hết" 
              value={`${lowStockProducts.length} mặt hàng`} 
              delta="Cần bổ sung gấp" 
              tone={lowStockProducts.length > 0 ? "warning" : "positive"} 
            />
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <RevenueLineChart data={revenueData} />
            
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-700">Top sản phẩm bán chạy</p>
              <div className="mt-4 space-y-4">
                {topProducts.length === 0 ? (
                  <p className="text-sm text-slate-400">Chưa có dữ liệu giao dịch</p>
                ) : (
                  topProducts.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex-1 pr-4">
                        <p className="text-sm font-semibold text-slate-700 truncate">
                          {p.productName}
                        </p>
                        <p className="text-xs text-slate-400">Top #{idx + 1} bán chạy</p>
                      </div>
                      <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                        Đã bán: {p.totalQuantity} sp
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-700">Cảnh báo tồn kho</p>
              <p className="text-xs text-slate-500">Mặt hàng còn lại ít hơn hoặc bằng 5 sản phẩm</p>
              <div className="mt-4 space-y-3">
                {lowStockProducts.length === 0 ? (
                  <p className="text-sm text-emerald-600 font-semibold bg-emerald-50 p-3 rounded-xl">
                    ✓ Tất cả sản phẩm đều đủ lượng tồn kho an toàn!
                  </p>
                ) : (
                  lowStockProducts.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <span className="text-sm font-semibold text-slate-700">{product.productName}</span>
                        <p className="text-xs text-slate-400">{product.productCode} · {product.categoryName}</p>
                      </div>
                      <span className="rounded-xl bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
                        Chỉ còn {product.totalStock ?? 0} chiếc
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-700">Chi nhánh hoạt động</p>
              <p className="text-xs text-slate-500">Danh sách chi nhánh trong hệ thống</p>
              <div className="mt-4 space-y-4">
                {branches.length === 0 ? (
                  <p className="text-sm text-slate-400">Chưa có dữ liệu chi nhánh</p>
                ) : (
                  branches.map((b) => (
                    <div key={b.id} className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-semibold text-slate-700">{b.branchName}</span>
                        <p className="text-xs text-slate-400">{b.branchCode} · {b.address || "Chưa cập nhật địa chỉ"}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold ${
                          b.active !== false ? "text-emerald-600" : "text-amber-500"
                        }`}>
                          ● {b.active !== false ? "Hoạt động" : "Bảo trì"}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}
