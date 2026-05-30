import { Branch } from "~/types/branch";

type BranchMapProps = {
  branches: Branch[];
};

export default function BranchMap({ branches }: BranchMapProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-700">Ban do chi nhanh</p>
          <p className="text-xs text-slate-500">
            Minh hoa vi tri theo khu vuc
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {branches.length} dia diem
        </span>
      </div>
      <div className="relative mt-6 h-64 overflow-hidden rounded-2xl bg-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,51,104,0.2),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(0,51,104,0.18),transparent_50%)]" />
        {branches.slice(0, 6).map((branch, index) => (
          <div
            key={branch.id}
            className="absolute flex items-center gap-2"
            style={{
              top: `${20 + index * 10}%`,
              left: `${15 + index * 12}%`,
            }}
          >
            <span className="h-3 w-3 rounded-full bg-[#003368] shadow" />
            <span className="text-xs font-semibold text-slate-700">
              {branch.code}
            </span>
          </div>
        ))}
        <div className="absolute bottom-4 right-4 rounded-xl bg-white/90 px-3 py-2 text-xs text-slate-600 shadow">
          Map preview
        </div>
      </div>
    </div>
  );
}
