import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useTracePlayer } from "./TracePlayer";
import PlaybackControls from "./PlaybackControls";
import StepNarration from "./StepNarration";
import PredictionChallenge from "./PredictionChallenge";
import PassSummary from "./PassSummary";
import StepHistory from "./StepHistory";
const BG = "#0f172a";

const W = 640;
const H = 420;

/** Stack visualization — boxes stack bottom→top from cur.frontier. */
export default function StackSim() {
  const { trace, cur, prediction } = useTracePlayer();
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const cx = W / 2 - 60;
    svg.append("rect").attr("x", cx - 70).attr("y", 30)
      .attr("width", 140).attr("height", H - 70).attr("rx", 8)
      .attr("fill", "none")
      .attr("stroke", cur.action === "underflow" ? "#ef4444" : "#64748b")
      .attr("stroke-width", cur.action === "underflow" ? 4 : 3);
    const items = cur.frontier || [];
    items.forEach((label, i) => {
      const y = H - 50 - 60 * (i + 1);
      const isTop = i === items.length - 1;
      const isTarget = cur.node === label &&
        (cur.action === "pop" || cur.action === "peek" || cur.action === "push");
      svg.append("rect").attr("x", cx - 60).attr("y", y).attr("width", 120)
        .attr("height", 52).attr("rx", 6)
        .attr("fill", isTarget ? "#f59e0b" : "#22c55e")
        .attr("fill-opacity", 0.85)
        .attr("stroke", "#0f172a").attr("stroke-width", 2);
      svg.append("text").attr("x", cx).attr("y", y + 33)
        .attr("fill", "#fff").attr("font-size", 22).attr("text-anchor", "middle")
        .attr("font-weight", 700).text(label);
      if (isTop) {
        svg.append("text").attr("x", cx + 82).attr("y", y + 33)
          .attr("fill", "#fbbf24").attr("font-size", 16)
          .text("← top");
      }
    });
    if (cur.action === "underflow") {
      svg.append("text").attr("x", W / 2).attr("y", H / 2)
        .attr("fill", "#ef4444").attr("font-size", 26).attr("text-anchor", "middle")
        .attr("font-weight", 700).text("underflow！空堆疊不能 pop");
    }
    svg.append("text").attr("x", cx).attr("y", 20)
      .attr("fill", "#94a3b8").attr("font-size", 15).attr("text-anchor", "middle")
      .text("stack（底→頂）");
  }, [cur]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg"
          style={{ background: BG }} role="img" aria-label="Stack 堆疊視覺化" />
        <div className="mt-3">
          <PlaybackControls />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          圖例：<span className="text-green-400">綠</span>＝在堆疊中、
          <span className="text-amber-400">金</span>＝当前操作目标、
          <span className="text-red-400">紅框</span>＝underflow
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
          <div className="mb-1 text-sm font-semibold">堆疊狀態（底→頂）</div>
          <div className="mb-2 flex flex-col-reverse gap-1">
            {(cur.frontier || []).map((c, i) => (
              <span key={i} className={`rounded px-2 py-0.5 ${
                i === (cur.frontier || []).length - 1
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                  : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
              }`}>
                {c}{i === (cur.frontier || []).length - 1 ? "  ← top" : ""}
              </span>
            ))}
            {(cur.frontier || []).length === 0 && (
              <span className="text-slate-500">（空堆疊）</span>
            )}
          </div>
          <div className="text-slate-500">操作</div>
          <div className="font-mono text-slate-700 dark:text-slate-300">
            {cur.action_zh}{cur.node ? `（${cur.node}）` : ""}
          </div>
        </div>
        <StepHistory />
      </div>
    </div>
  );
}
