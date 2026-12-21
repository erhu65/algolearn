import { useTracePlayer } from "./TracePlayer";
import PlaybackControls from "./PlaybackControls";
import StepNarration from "./StepNarration";
import PredictionChallenge from "./PredictionChallenge";
import PassSummary from "./PassSummary";
import StepHistory from "./StepHistory";

/** Bubble sort visualization — driven by the synchronized trace. */
export default function ArraySim() {
  const { trace, cur, prediction } = useTracePlayer();
  const input = trace.input || [];
  const max = Math.max(...input);
  const sf = cur.sorted_from ?? 0;
  const color = (i: number) => {
    if (sf > 0 && i >= sf) return "#22c55e";
    if (i === cur.a || i === cur.b) {
      if (cur.action === "swap") return "#ef4444";
      if (cur.action === "cmp") return "#22d3ee";
    }
    return "#64748b";
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
      <div className="min-w-0">
        <div className="flex h-52 items-end gap-2 rounded-lg bg-slate-900 p-4">
          {(cur.arr || []).map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs text-slate-300">{v}</span>
              <div
                className="w-full rounded-t transition-all duration-200"
                style={{ height: `${(v / max) * 140}px`, background: color(i) }}
              />
              <span className="text-[10px] text-slate-400">{i}</span>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <PlaybackControls />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          圖例：<span className="text-cyan-400">cyan</span>＝正在比較、
          <span className="text-red-400">紅</span>＝交換中、
          <span className="text-green-400">綠</span>＝已就緒區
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
          <div className="mb-1 text-sm font-semibold">目前狀態</div>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="text-slate-500">輪次 (pass)</td>
                <td>{cur.phase > 0 ? cur.phase : "—"}</td>
              </tr>
              <tr>
                <td className="text-slate-500">比較次數</td>
                <td>{cur.comparisons ?? 0}</td>
              </tr>
              <tr>
                <td className="text-slate-500">交換次數</td>
                <td>{cur.swaps ?? 0}</td>
              </tr>
              <tr>
                <td className="text-slate-500">已就緒區</td>
                <td>{sf > 0 ? `index ≥ ${sf}` : "全部"}</td>
              </tr>
            </tbody>
          </table>
          {cur.action === "done" && (
            <p className="mt-2 font-semibold text-green-500">
              完成：{(cur.arr || []).join(", ")}
            </p>
          )}
        </div>
        <StepHistory />
      </div>
    </div>
  );
}