import { useState } from "react";

/**
 * ComplexityVisualizer — Stage 8. Shows WHY complexity matters: how the
 * operation count grows as the input grows. Log-scale y axis makes the three
 * growth classes directly comparable. The module's own curve is highlighted.
 */
const N_MIN = 4;
const N_MAX = 120;

export type CurveId = "n" | "nlogn" | "n2";

const CURVES: { id: CurveId; label: string; f: (n: number) => number; color: string }[] = [
  { id: "n", label: "O(n)", f: (n) => n, color: "#22c55e" },
  { id: "nlogn", label: "O(n log n)", f: (n) => n * Math.log2(n), color: "#38bdf8" },
  { id: "n2", label: "O(n²)", f: (n) => n * n, color: "#f43f5e" },
];

export default function ComplexityVisualizer({ highlight }: { highlight?: CurveId }) {
  const [n, setN] = useState(32);
  const W = 640;
  const H = 260;
  const PAD_L = 46;
  const PAD_R = 14;
  const PAD_T = 14;
  const PAD_B = 30;
  const logMax = Math.log10(N_MAX * N_MAX);
  const x = (v: number) => PAD_L + ((v - N_MIN) / (N_MAX - N_MIN)) * (W - PAD_L - PAD_R);
  const y = (v: number) =>
    H - PAD_B - (Math.log10(Math.max(1, v)) / logMax) * (H - PAD_T - PAD_B);
  const pathOf = (f: (n: number) => number) => {
    const pts: string[] = [];
    for (let i = N_MIN; i <= N_MAX; i++) {
      pts.push(`${i === N_MIN ? "M" : "L"}${x(i).toFixed(1)},${y(f(i)).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const ticks = [1, 10, 100, 1000, 10000];
  const fmtInt = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v));

  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-2 text-sm font-semibold">
        📈 操作次數隨 n 怎麼增長？（縱軸對數座標 — 曲線越陡，增长越快）
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
        aria-label="演算法增長率比較圖">
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD_L} x2={W - PAD_R} y1={y(t)} y2={y(t)}
              stroke="#64748b" strokeOpacity={0.25} strokeDasharray="3 3"
            />
            <text x={PAD_L - 6} y={y(t) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">
              {fmtInt(t)}
            </text>
          </g>
        ))}
        {[10, 40, 80, 120].map((t) => (
          <text key={t} x={x(t)} y={H - 10} textAnchor="middle" fontSize={10} fill="#94a3b8">
            {t}
          </text>
        ))}
        {CURVES.map((c) => {
          const hl = highlight === c.id;
          return (
            <g key={c.id}>
              <path
                d={pathOf(c.f)} fill="none" stroke={c.color}
                strokeWidth={hl ? 3.5 : 1.6}
                opacity={highlight && !hl ? 0.45 : 0.95}
              />
              <text
                x={x(N_MAX) - 4} y={y(c.f(N_MAX)) - 6} textAnchor="end" fontSize={11}
                fill={c.color} fontWeight={hl ? 700 : 400}
              >
                {c.label}
              </text>
            </g>
          );
        })}
        <line
          x1={x(n)} x2={x(n)} y1={PAD_T} y2={H - PAD_B}
          stroke="#6366f1" strokeOpacity={0.5} strokeDasharray="4 3"
        />
        {CURVES.map((c) => (
          <circle
            key={c.id} cx={x(n)} cy={y(c.f(n))} r={4} fill={c.color}
            stroke={highlight === c.id ? "#fff" : "none"} strokeWidth={1.5}
          />
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          n =
          <input
            type="range" min={N_MIN} max={N_MAX} value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-44 accent-indigo-500"
          />
          <span className="font-mono font-semibold">{n}</span>
        </label>
        <div className="flex flex-wrap gap-3 text-xs">
          {CURVES.map((c) => (
            <span
              key={c.id}
              style={{ color: c.color }}
              className={highlight === c.id ? "font-bold" : ""}
            >
              {c.label} ≈ {fmtInt(c.f(n))} 次
            </span>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        n 变成 2 倍時：O(n) → 2 倍、O(n log n) → 約 2.1 倍、O(n²) →{" "}
        <b>4 倍</b>。
        {highlight === "n2" &&
          " 這就是 O(n²) 演算法在 n 變大時完全不能接受的原因 — 每一對元素都要比較一次。"}
        {highlight === "nlogn" &&
          " Dijkstra 的 O((V+E) log V) 就落在中間：比平方慢、比線性快。"}
      </p>
    </div>
  );
}