import { useEffect, useState } from "react";
import AppShell from "~/components/layout/AppShell";
import RevenueLineChart from "~/components/charts/RevenueLineChart";
import { useAuth } from "~/lib/useAuth";
import { formatCurrency } from "~/lib/format";
import StatCard from "~/components/ui/StatCard";
import { Calendar } from "lucide-react";
import { apiFetch } from "~/lib/api";
import type { RevenueRecord } from "~/types/revenue";

type BranchOpt = {
  id: string;
  branchCode: string;
  branchName: string;
};

export default function RevenuePage() {
  const { user, authChecked } = useAuth();
  
  const [branches, setBranches] = useState<BranchOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Statistics State
  const [summaryStats, setSummaryStats] = useState({
    totalInvoices: 0,
    totalProductsSold: 0,
    totalRevenue: 0,
    totalDiscount: 0,
    netRevenue: 0,
    grossProfit: 0,
  });

  const [revenueData, setRevenueData] = useState<RevenueRecord[]>([]);

  const loadFilterOptions = async () => {
    try {
      const res = await apiFetch("/branches/list");
      if (res && res.data) {
        setBranches(res.data);
      }
    } catch (err) {
      console.error("Failed to load branches filter", err);
      setBranches([
        { id: "1", branchCode: "PNJ-SG", branchName: "PNJ Sài Gòn Center" },
        { id: "2", branchCode: "PNJ-HN", branchName: "PNJ Hoàn Kiếm" },
      ]);
    }
  };

  const loadRevenueStats = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Build Query Parameters
      const params = new URLSearchParams();
      if (selectedBranch !== "ALL") {
        params.append("branchId", selectedBranch);
      }
      if (fromDate) {
        params.append("from", fromDate);
      }
      if (toDate) {
        params.append("to", toDate);
      }

      const queryString = params.toString() ? `?${params.toString()}` : "";

      // 2. Fetch Summary Statistics
      const statsRes = await apiFetch(`/statistics/summary${queryString}`);
      if (statsRes && statsRes.data) {
        setSummaryStats({
          totalInvoices: statsRes.data.totalInvoices || 0,
          totalProductsSold: statsRes.data.totalProductsSold || 0,
          totalRevenue: statsRes.data.totalRevenue || 0,
          totalDiscount: statsRes.data.totalDiscount || 0,
          netRevenue: statsRes.data.netRevenue || 0,
          grossProfit: statsRes.data.grossProfit || 0,
        });
      }

      // 3. Fetch Invoices and calculate monthly distribution
      const invoicesRes = await apiFetch("/invoices");
      if (invoicesRes && invoicesRes.data) {
        const list = (invoicesRes.data.content || []) as any[];
        
        // Filter by branch locally if selected
        const filteredList = list.filter((inv) => {
          const matchesBranch = selectedBranch === "ALL" || inv.branchId === selectedBranch;
          
          let matchesDate = true;
          if (fromDate) {
            matchesDate = matchesDate && new Date(inv.createdAt) >= new Date(fromDate);
          }
          if (toDate) {
            matchesDate = matchesDate && new Date(inv.createdAt) <= new Date(toDate + "T23:59:59");
          }
          
          return matchesBranch && matchesDate && inv.status === "PAID";
        });

        // Group into months for charts
        const monthlyMap: Record<string, { revenue: number; orders: number; grossProfit: number }> = {};
        
        filteredList.forEach((inv) => {
          const date = new Date(inv.createdAt);
          const key = `Tháng ${date.getMonth() + 1}`;
          if (!monthlyMap[key]) {
            monthlyMap[key] = { revenue: 0, orders: 0, grossProfit: 0 };
          }
          const rev = inv.finalAmount || inv.totalAmount || 0;
          monthlyMap[key].revenue += rev;
          monthlyMap[key].orders += 1;

          let importCost = 0;
          if (inv.items && Array.isArray(inv.items)) {
            inv.items.forEach((item: any) => {
              importCost += (item.importPrice || 0) * (item.quantity || 0);
            });
          }
          monthlyMap[key].grossProfit += (rev - importCost);
        });

        // Convert to RevenueRecord array
        const formatted: RevenueRecord[] = Object.entries(monthlyMap).map(([month, val]) => ({
          month,
          revenue: val.revenue,
          orders: val.orders,
          grossProfit: val.grossProfit,
        }));

        // Sort by Month Index
        formatted.sort((a, b) => {
          const numA = parseInt(a.month.replace("Tháng ", ""));
          const numB = parseInt(b.month.replace("Tháng ", ""));
          return numA - numB;
        });

        setRevenueData(formatted);
      }
    } catch (err: any) {
      console.error(err);
      setError("Không thể tải thông tin thống kê. Hiển thị báo cáo mẫu.");
      setSummaryStats({
        totalInvoices: 0,
        totalProductsSold: 0,
        totalRevenue: 0,
        totalDiscount: 0,
        netRevenue: 0,
        grossProfit: 0,
      });

      setRevenueData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFilterOptions();
  }, []);

  useEffect(() => {
    loadRevenueStats();
  }, [selectedBranch, fromDate, toDate]);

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
      title="Báo cáo doanh thu"
      subtitle="Thống kê tài chính, biên lợi nhuận và doanh số bán lẻ PNJ"
    >
      {error && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-semibold text-amber-700">
          ⚠️ {error}
        </div>
      )}

      {/* Dynamic Filters Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-45 flex-1">
            <span className="text-xs font-semibold text-slate-500">Xem theo chi nhánh</span>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="ALL">Tất cả chi nhánh hệ thống</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.branchName} ({b.branchCode})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-45">
            <span className="text-xs font-semibold text-slate-500">Từ ngày</span>
            <div className="relative mt-1.5">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Calendar className="h-4 w-4" />
              </div>
              <input
                type="date"
                value={fromDate}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onKeyDown={(e) => e.preventDefault()} // Ngăn nhập tay
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2 text-sm outline-none focus:border-brand cursor-pointer"
              />
            </div>
          </div>

          <div className="min-w-45">
            <span className="text-xs font-semibold text-slate-500">Đến ngày</span>
            <div className="relative mt-1.5">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Calendar className="h-4 w-4" />
              </div>
              <input
                type="date"
                value={toDate}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onKeyDown={(e) => e.preventDefault()} // Ngăn nhập tay
                onChange={(e) => setToDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2 text-sm outline-none focus:border-brand cursor-pointer"
              />
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedBranch("ALL");
              setFromDate("");
              setToDate("");
            }}
            type="button"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            Mặc định
          </button>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tổng doanh thu gộp" value={formatCurrency(summaryStats.totalRevenue)} delta="Trước chiết khấu" tone="neutral" />
        <StatCard label="Khấu trừ giảm giá" value={`-${formatCurrency(summaryStats.totalDiscount)}`} delta="Đã trừ trực tiếp" tone="neutral" />
        <StatCard label="DOANH THU THUẦN" value={formatCurrency(summaryStats.netRevenue)} delta="+12.2% so với tháng trước" tone="positive" />
        <StatCard label="Đơn thành công" value={`${summaryStats.totalInvoices} hóa đơn`} delta={`Đã xuất ${summaryStats.totalProductsSold} sản phẩm`} tone="positive" />
      </section>

      {/* Charts & Details Section */}
      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm font-semibold text-slate-500">
          Đang tổng hợp số liệu tài chính...
        </div>
      ) : (
        <>
          <section className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <RevenueLineChart data={revenueData} />
            
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-700">Biến động đóng góp</p>
              <p className="text-xs text-slate-500">Tỷ trọng doanh số theo chu kỳ hàng tháng</p>
              <div className="mt-4 space-y-4">
                {revenueData.map((item) => (
                  <div key={item.month} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">{item.month}</p>
                      <p className="text-xs text-slate-400">Đã bán {item.orders} hóa đơn</p>
                    </div>
                    <span className="text-sm font-black text-brand">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Revenue Distribution Comparison Table */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50/50">
              <div>
                <p className="text-sm font-semibold text-slate-700">Bảng chi tiết hiệu suất tháng</p>
                <p className="text-xs text-slate-500">Số liệu bán hàng, số hóa đơn thành công và lợi nhuận gộp</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">Tháng thống kê</th>
                    <th className="px-5 py-3 text-right">Doanh thu ròng</th>
                    <th className="px-5 py-3 text-center">Hóa đơn xuất</th>
                    <th className="px-5 py-3 text-right">Lợi nhuận gộp thực tế</th>
                  </tr>
                </thead>
                <tbody>
                  {revenueData.map((item) => (
                    <tr key={item.month} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                      <td className="px-5 py-4 font-bold text-brand">{item.month}</td>
                      <td className="px-5 py-4 text-right font-semibold text-slate-700">{formatCurrency(item.revenue)}</td>
                      <td className="px-5 py-4 text-center">
                        <span className="inline-block bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
                          {item.orders} đơn
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-emerald-600">
                        {formatCurrency(item.grossProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}
