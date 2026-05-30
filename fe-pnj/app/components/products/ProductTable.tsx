import type { Product } from "~/types/product";
import { formatCurrency, formatDate } from "~/lib/format";
import { canManageProducts } from "~/lib/permissions";
import type { User } from "~/lib/auth";

type ProductTableProps = {
  products: Product[];
  user: User;
};

const statusStyles: Record<Product["status"], string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  DRAFT: "bg-slate-100 text-slate-600",
  OUT_OF_STOCK: "bg-amber-50 text-amber-700",
  DISCONTINUED: "bg-rose-50 text-rose-700",
};

export default function ProductTable({ products, user }: ProductTableProps) {
  const canEdit = canManageProducts(user.role);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-700">
            Danh sach san pham
          </p>
          <p className="text-xs text-slate-500">
            Cap nhat gia va ton kho theo thoi gian thuc
          </p>
        </div>
        <button
          type="button"
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
        >
          Xuat Excel
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-3">Ma</th>
              <th className="px-5 py-3">San pham</th>
              <th className="px-5 py-3">Danh muc</th>
              <th className="px-5 py-3">Gia ban</th>
              <th className="px-5 py-3">Ton kho</th>
              <th className="px-5 py-3">Trang thai</th>
              <th className="px-5 py-3">Cap nhat</th>
              <th className="px-5 py-3">Hanh dong</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-8 text-center text-sm text-slate-400"
                >
                  Chua co du lieu san pham
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr
                  key={product.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-4 text-xs font-semibold text-slate-500">
                    {product.code}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-700">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {product.material} - {product.weight} {product.weightUnit}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {product.category}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-700">
                      {formatCurrency(product.sellingPrice)}
                    </p>
                    {product.discountPrice ? (
                      <p className="text-xs text-rose-600">
                        {formatCurrency(product.discountPrice)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-700">
                        {product.stock}
                      </span>
                      <span className="text-xs text-slate-400">san pham</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[product.status]
                      }`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {formatDate(product.updatedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
                      >
                        Xem
                      </button>
                      {canEdit ? (
                        <>
                          <button
                            type="button"
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand"
                          >
                            Sua
                          </button>
                          <button
                            type="button"
                            className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            Xoa
                          </button>
                        </>
                      ) : null}
                    </div>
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
