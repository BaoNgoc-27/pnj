import type { Invoice } from "~/types/invoice";
import { formatCurrency, formatDate } from "~/lib/format";
import type { User } from "~/lib/auth";
import { canCreateInvoice } from "~/lib/permissions";

type InvoiceTableProps = {
  invoices: Invoice[];
  user: User;
};

const statusClasses: Record<Invoice["status"], string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  CANCELLED: "bg-rose-50 text-rose-700",
};

export default function InvoiceTable({ invoices, user }: InvoiceTableProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-700">Danh sach hoa don</p>
          <p className="text-xs text-slate-500">
            Theo doi tinh trang thanh toan va PDF
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
          >
            Xuat PDF tong
          </button>
          {canCreateInvoice(user.role) ? (
            <button
              type="button"
              className="rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              + Tao hoa don
            </button>
          ) : null}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-3">Ma</th>
              <th className="px-5 py-3">Khach hang</th>
              <th className="px-5 py-3">Gia tri</th>
              <th className="px-5 py-3">Thanh toan</th>
              <th className="px-5 py-3">Trang thai</th>
              <th className="px-5 py-3">Ngay tao</th>
              <th className="px-5 py-3">PDF</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-8 text-center text-sm text-slate-400"
                >
                  Chua co du lieu hoa don
                </td>
              </tr>
            ) : (
              invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-4 text-xs font-semibold text-slate-500">
                    {invoice.code}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-700">
                      {invoice.customer}
                    </p>
                    <p className="text-xs text-slate-500">
                      {invoice.items} san pham
                    </p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {formatCurrency(invoice.amount)}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {invoice.method}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusClasses[invoice.status]
                      }`}
                    >
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {formatDate(invoice.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
                    >
                      Xuat PDF
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
