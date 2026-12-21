import { useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";
import { useTracePlayer } from "./TracePlayer";
import PlaybackControls from "./PlaybackControls";
import StepNarration from "./StepNarration";
import PredictionChallenge from "./PredictionChallenge";
import PassSummary from "./PassSummary";
import StepHistory from "./StepHistory";

const W = 640;
const H = 380;

const fmt = (d?: number | null) => (d == null ? "∞" : String(d));

/** Dijkstra graph visualization — driven by the synchronized trace. */
export default function DijkstraSim() {
  const { trace, cur, prediction } = useTracePlayer();
  const svgRef = useRef<SVGSVGElement>(null);

  const pathEdges = useMemo(() => {
    const s = new Set<string>();
    const p = trace.path || [];
    for (let i = 0; i < p.length - 1; i++) {
      s.add(`${p[i]}-${p[i + 1]}`);
      s.add(`${p[i + 1]}-${p[i]}`);
    }
    return s;
  }, [trace]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    if (!trace.graph) return;
    const node = (id: string) => trace.graph!.nodes.find((n) => n.id === id)!;
    for (const e of trace.graph.edges) {
      const a = node(e.u);
      const b = node(e.v);
      const key = `${e.u}-${e.v}`;
      const onPath = cur.action === "path" && pathEdges.has(key);
      const relaxing =
        cur.relax && cur.relax.from === e.u && cur.relax.to === e.v;
      svg
        .append("line")
        .attr("x1", a.x)
        .attr("y1", a.y)
        .attr("x2", b.x)
        .attr("y2", b.y)
        .attr(
          "stroke",
          relaxing ? "#22d3ee" : onPath ? "#f59e0b" : "#64748b"
        )
        .attr("stroke-width", relaxing || onPath ? 4 : 1.8);
      svg
        .append("text")
        .attr("x", (a.x + b.x) / 2)
        .attr("y", (a.y + b.y) / 2 - 6)
        .attr("fill", "#94a3b8")
        .attr("font-size", 12)
        .attr("text-anchor", "middle")
        .text(String(e.w));
    }
    for (const n of trace.graph.nodes) {
      const visited = (cur.visited || []).includes(n.id);
      const frontier = (cur.frontier || []).includes(n.id);
      const isGoal = n.id === trace.goal;
      svg
        .append("circle")
        .attr("cx", n.x)
        .attr("cy", n.y)
        .attr("r", 17)
        .attr(
          "fill",
          visited ? "#22c55e" : frontier ? "#38bdf8" : "#334155"
        )
        .attr("stroke", isGoal ? "#f59e0b" : "#0f172a")
        .attr("stroke-width", isGoal ? 3 : 1.5);
      svg
        .append("text")
        .attr("x", n.x)
        .attr("y", n.y + 4)
        .attr("fill", "#fff")
        .attr("font-size", 13)
        .attr("text-anchor", "middle")
        .attr("font-weight", 700)
        .text(n.id);
      const d = cur.dist?.[n.id];
      svg
        .append("text")
        .attr("x", n.x)
        .attr("y", n.y + 32)
        .attr("fill", d == null ? "#94a3b8" : "#fbbf24")
        .attr("font-size", 12)
        .attr("text-anchor", "middle")
        .text(fmt(d));
    }
  }, [cur, trace, pathEdges]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
      <div className="min-w-0">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full rounded-lg bg-slate-900"
          role="img"
          aria-label="Dijkstra 圖形視覺化"
        />
        <div className="mt-3">
          <PlaybackControls />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          圖例：<span className="text-cyan-400">cyan 邊</span>＝正在鬆弛、
          <span className="text-sky-400">藍節點</span>＝frontier、
          <span className="text-green-400">綠</span>＝已確定、
          <span className="text-amber-400">金</span>＝最短路徑
        </p>
        <div className="mt-4">
          <StepNarration />
        </div>
        {prediction && (
          <div className="mt-4">
            <PredictionChallenge prediction={prediction} />
          </div>
        )}
        <div className="mt-4">
          <PassSummary />
        </div>
      </div>
      <div className="space-y-3">
        <div className="card p-3 text-xs">
          <div className="mb-1 text-sm font-semibold">目前狀態（dist / prev）</div>
          <table className="w-full">
            <thead>
              <tr className="text-left text-slate-500">
                <th>節點</th>
                <th>dist</th>
                <th>prev</th>
              </tr>
            </thead>
            <tbody>
              {(trace.graph?.nodes || []).map((n) => (
                <tr
                  key={n.id}
                  className="border-t border-slate-200 dark:border-slate-700"
                >
                  <td>
                    {n.id}
                    {(cur.visited || []).includes(n.id) ? " ✓" : ""}
                  </td>
                  <td>{fmt(cur.dist?.[n.id])}</td>
                  <td>{cur.prev?.[n.id] ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {cur.action === "path" && (
            <p className="mt-2 font-semibold text-amber-500">
              最短路徑：{(trace.path || []).join(" → ")}
            </p>
          )}
        </div>
        <StepHistory />
      </div>
    </div>
  );
}