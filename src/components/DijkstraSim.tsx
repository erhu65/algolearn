import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { Trace } from "../types";

const W = 640;
const H = 380;

const fmt = (d?: number | null) =>
  d == null || d === Infinity ? "∞" : String(d);

export default function DijkstraSim({ trace }: { trace: Trace }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const svgRef = useRef<SVGSVGElement>(null);
  const last = trace.steps.length - 1;
  const cur = trace.steps[Math.min(step, last)];

  const pathEdges = useMemo(() => {
    const s = new Set<string>();
    for (let i = 0; i < trace.path.length - 1; i++) {
      s.add(`${trace.path[i]}-${trace.path[i + 1]}`);
      s.add(`${trace.path[i + 1]}-${trace.path[i]}`);
    }
    return s;
  }, [trace]);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, last)), 900 / speed);
    return () => clearTimeout(t);
  }, [playing, step, speed, last]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const node = (id: string) => trace.graph.nodes.find((n) => n.id === id)!;
    for (const e of trace.graph.edges) {
      const a = node(e.u);
      const b = node(e.v);
      const key = `${e.u}-${e.v}`;
      const onPath = step === last && pathEdges.has(key);
      const relaxing = cur.relax && cur.relax.from === e.u && cur.relax.to === e.v;
      svg.append("line")
        .attr("x1", a.x).attr("y1", a.y).attr("x2", b.x).attr("y2", b.y)
        .attr("stroke", relaxing ? "#22d3ee" : onPath ? "#f59e0b" : "#64748b")
        .attr("stroke-width", relaxing || onPath ? 4 : 1.8);
      svg.append("text")
        .attr("x", (a.x + b.x) / 2).attr("y", (a.y + b.y) / 2 - 6)
        .attr("fill", "#94a3b8").attr("font-size", 12).attr("text-anchor", "middle")
        .text(String(e.w));
    }
    for (const n of trace.graph.nodes) {
      const visited = cur.visited.includes(n.id);
      const frontier = cur.frontier.includes(n.id);
      const isGoal = n.id === trace.goal;
      svg.append("circle")
        .attr("cx", n.x).attr("cy", n.y).attr("r", 17)
        .attr("fill", visited ? "#22c55e" : frontier ? "#38bdf8" : "#334155")
        .attr("stroke", isGoal ? "#f59e0b" : "#0f172a")
        .attr("stroke-width", isGoal ? 3 : 1.5);
      svg.append("text")
        .attr("x", n.x).attr("y", n.y + 4)
        .attr("fill", "#fff").attr("font-size", 13).attr("text-anchor", "middle")
        .attr("font-weight", 700).text(n.id);
      const d = cur.dist[n.id];
      svg.append("text")
        .attr("x", n.x).attr("y", n.y + 32)
        .attr("fill", d == null || d === Infinity ? "#94a3b8" : "#fbbf24")
        .attr("font-size", 12).attr("text-anchor", "middle")
        .text(fmt(d));
    }
  }, [step, trace, cur, pathEdges]);

  const btn = "rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800";
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-900" />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className={btn} onClick={() => { setStep(0); setPlaying(false); }}>⏮ 重來</button>
          <button className={btn} onClick={() => setStep((s) => Math.max(0, s - 1))}>◀ 上一步</button>
          <button className={btn} onClick={() => setPlaying((p) => !p)}>
            {playing ? "⏸ 暫停" : "▶ 播放"}
          </button>
          <button className={btn} onClick={() => setStep((s) => Math.min(last, s + 1))}>下一步 ▶</button>
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}
            className={btn} aria-label="速度">
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
          </select>
          <input type="range" min={0} max={last} value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            className="flex-1 accent-indigo-500" aria-label="步驟" />
          <span className="text-xs text-slate-500">{step}/{last}</span>
        </div>
      </div>
      <div className="card p-3 text-xs">
        <div className="mb-1 font-semibold text-sm">目前狀態</div>
        <p className="mb-2 text-slate-600 dark:text-slate-300">{cur.desc}</p>
        {cur.relax && (
          <p className="mb-2 text-cyan-600 dark:text-cyan-300">
            鬆弛 {cur.relax.from}→{cur.relax.to}：{cur.relax.old} ⇒ {cur.relax.fresh}
          </p>
        )}
        <table className="w-full">
          <thead><tr className="text-left text-slate-500"><th>節點</th><th>dist</th><th>prev</th></tr></thead>
          <tbody>
            {trace.graph.nodes.map((n) => (
              <tr key={n.id} className="border-t border-slate-200 dark:border-slate-700">
                <td>{n.id}{cur.visited.includes(n.id) ? " ✓" : ""}</td>
                <td>{fmt(cur.dist[n.id])}</td>
                <td>{cur.prev[n.id] ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {step === last && (
          <p className="mt-2 font-semibold text-amber-500">
            最短路徑：{trace.path.join(" → ")}
          </p>
        )}
      </div>
    </div>
  );
}
