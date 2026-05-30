import type { RevenueRecord } from "~/types/revenue";

const buildPoints = (data: RevenueRecord[]) => {
  if (data.length < 2) {
    return "";
  }

  const max = Math.max(...data.map((item) => item.revenue));
  const min = Math.min(...data.map((item) => item.revenue));
  const range = Math.max(max - min, 1);

  return data
    .map((item, index) => {
      const x = (index / (data.length - 1)) * 280 + 10;
      const y = 120 - ((item.revenue - min) / range) * 90;
      return `${x},${y}`;
    })
    .join(" ");
};

type RevenueLineChartProps = {
  data: RevenueRecord[];
};

export default function RevenueLineChart({ data }: RevenueLineChartProps) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-700">
              Doanh thu 6 tháng
            </p>
          </div>
        </div>
        <div className="mt-6 flex h-40 items-center justify-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400">
          Chưa có dữ liệu doanh thu
        </div>
      </div>
    );
  }

  const points = buildPoints(data);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-700">Doanh thu 6 tháng</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          +9.2%
        </span>
      </div>
      <svg viewBox="0 0 300 140" className="mt-4 h-40 w-full">
        {points ? (
          <polyline
            fill="none"
            stroke="#003368"
            strokeWidth="3"
            points={points}
          />
        ) : null}
        {data.map((item, index) => {
          const max = Math.max(...data.map((v) => v.revenue));
          const min = Math.min(...data.map((v) => v.revenue));
          const range = Math.max(max - min, 1);
          const x = data.length === 1 ? 150 : (index / (data.length - 1)) * 280 + 10;
          const y = 120 - ((item.revenue - min) / range) * 90;

          return (
            <g key={item.month}>
              <circle cx={x} cy={y} r="5" fill="#003368" />
              <text
                x={x}
                y={135}
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                {item.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
