type StatCardProps = {
  label: string;
  value: string;
  delta: string;
  tone?: "positive" | "neutral" | "warning";
};

const toneClasses = {
  positive: "bg-emerald-50 text-emerald-700",
  neutral: "bg-slate-100 text-slate-600",
  warning: "bg-amber-50 text-amber-700",
};

export default function StatCard({
  label,
  value,
  delta,
  tone = "neutral",
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
        {label}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-2xl font-semibold text-slate-800">{value}</p>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            toneClasses[tone]
          }`}
        >
          {delta}
        </span>
      </div>
    </div>
  );
}
