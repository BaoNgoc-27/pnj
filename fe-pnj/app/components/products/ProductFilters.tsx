import { canManageProducts } from "~/lib/permissions";
import type { User } from "~/lib/auth";

type ProductFiltersProps = {
  user: User;
};

export default function ProductFilters({ user }: ProductFiltersProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1 min-w-55">
          <span className="text-xs font-semibold text-slate-500">
            Tim kiem san pham
          </span>
          <input
            type="text"
            placeholder="Ma san pham, ten, danh muc..."
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="min-w-40">
          <span className="text-xs font-semibold text-slate-500">Danh muc</span>
          <select className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option>Tat ca</option>
            <option>Nhan</option>
            <option>Bong tai</option>
            <option>Vong tay</option>
            <option>Day chuyen</option>
          </select>
        </label>
        <label className="min-w-40">
          <span className="text-xs font-semibold text-slate-500">Trang thai</span>
          <select className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option>Tat ca</option>
            <option>Active</option>
            <option>Draft</option>
            <option>Out of stock</option>
            <option>Discontinued</option>
          </select>
        </label>
        <label className="min-w-40">
          <span className="text-xs font-semibold text-slate-500">Chat lieu</span>
          <select className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option>Tat ca</option>
            <option>Vang 18K</option>
            <option>Vang 24K</option>
            <option>Vang trang</option>
            <option>Bach kim</option>
          </select>
        </label>
        <button
          type="button"
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-brand hover:text-brand"
        >
          Dat lai bo loc
        </button>
        {canManageProducts(user.role) ? (
          <button
            type="button"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
          >
            + Them san pham
          </button>
        ) : null}
      </div>
    </div>
  );
}
