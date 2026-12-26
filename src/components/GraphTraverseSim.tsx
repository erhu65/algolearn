import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useTracePlayer } from "./TracePlayer";
import PlaybackControls from "./PlaybackControls";
import StepNarration from "./StepNarration";
import PredictionChallenge from "./PredictionChallenge";
import PassSummary from "./PassSummary";
import StepHistory from "./StepHistory";

const W = 640;
const H = 380;

/** BFS/DFS graph traversal — phase 1 = BFS (queue), phase 2 = DFS (stack). */
export default function GraphTraverseSim() {
  const { trace, cur, prediction } = useTracePlayer();
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    if (!trace.graph) return;
    const node = (id: string) => trace.graph!.nodes.find((n) => n.id === id)!;
    for (const e of trace.graph.edges) {
      const a = node(e.u);
      const b = node(e.v);
      svg.append("line").attr("x1", a.x).attr("y1", a.y)
        .attr("x2", b.x).attr("y2", b.y)
        .attr("stroke", "#64748b").attr("stroke-width", 1.8);
    }
    for (const n of trace.graph.nodes) {
      const vi = (cur.visited || []).indexOf(n.id);
      const inCont = (cur.frontier || []).includes(n.id);
      const isCur = cur.node === n.id && cur.action === "pop";
      svg.append("circle").attr("cx", n.x).attr("cy", n.y).attr("r", 17)
        .attr("fill", vi >= 0 ? "#22c55e" : inCont ? "#38bdf8" : "#334155")
        .attr("stroke", isCur ? "#f59e0b" : "#0f172a")
        .attr("stroke-width", isCur ? 3 : 1.5);
      svg.append("text").attr("x", n.x).attr("y", n.y + 4)
        .attr("fill", "#fff").attr("font-size", 13).attr("text-anchor", "middle")
        .attr("font-weight", 700).text(n.id);
      if (vi >= 0) {
        svg.append("text").attr("x", n.x).attr("y", n.y + 32)
          .attr("fill", "#fbbf24").attr("font-size", 11).attr("text-anchor", "middle")
          .text(`#${vi + 1}`);
      }
    }
  }, [cur, trace]);

  const isBfs = cur.phase === 1;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isBfs
              ? "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
              : "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
          }`}>
            {isBfs ? "Stage 1 · BFS（queue）" : "Stage 2 · DFS（stack）"}
          </span>
          <span className="text-xs text-slate-500">
            同一張圖、只有 frontier 結構不同
          </span>
        </div>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-900"
          role="img" aria-label="BFS/DFS 圖形遍歷視覺化" />
        <div className="mt-3">
          <PlaybackControls />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          圖例：<span className="text-green-400">綠</span>＝已發現（#n＝發現順序）、
          <span className="text-sky-400">藍</span>＝在 queue/stack 中、
          <span className="text-amber-400">金環</span>＝當前 pops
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
          <div className="mb-1 text-sm font-semibold">
            {isBfs ? "Queue（頭→尾）" : "Stack（底→頂）"}
          </div>
          <div className="mb-2 flex flex-wrap gap-1">
            {(cur.frontier || []).length === 0 && (
              <span className="text-slate-500">（空）</span>
            )}
            {(cur.frontier || []).map((c, i) => (
              <span key={i} className="rounded bg-sky-100 px-2 py-0.5 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                {c}
              </span>
            ))}
          </div>
          <div className="text-slate-500">發現順序（拜訪）</div>
          <div className="font-mono text-slate-700 dark:text-slate-300">
            {(cur.visited || []).join(" → ") || "—"}
          </div>
        </div>
        <StepHistory />
      </div>
    </div>
  );
}
