import { useEffect, useState } from "react";

export interface BubbleStep {
  t: "cmp" | "swap" | "passend" | "done";
  pass: number; a: number; b: number;
  arr: number[]; sorted_from: number;
  c: number; s: number; desc: string;
}
export interface BubbleTrace {
  kind: "bubble"; input: number[]; steps: BubbleStep[];
}

export default function ArraySim({ trace }: { trace: BubbleTrace }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = trace.steps.length - 1;
  const cur = trace.steps[Math.min(step, last)];
  const max = Math.max(...trace.input);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, last)), 700 / speed);
    return () => clearTimeout(t);
  }, [playing, step, speed, last]);

  const btn = "rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800";
  const color = (i: number) => {
    if (cur.sorted_from > 0 && i >= cur.sorted_from) return "#22c55e";
    if ((i === cur.a || i === cur.b) && cur.t === "swap") return "#ef4444";
    if ((i === cur.a || i === cur.b) && cur.t === "cmp") return "#22d3ee";
    return "#64748b";
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div>
        <div className="flex h-52 items-end gap-2 rounded-lg bg-slate-900 p-4">
          {cur.arr.map((v, i) => (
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
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className={btn} onClick={() => { setStep(0); setPlaying(false); }}>⏮ 重來</button>
          <button className={btn} onClick={() => setStep((s) => Math.max(0, s - 1))}>◀ 上一步</button>
          <button className={btn} onClick={() => setPlaying((p) => !p)}>
            {playing ? "⏸ 暫停" : "▶ 播放"}
          </button>
          <button className={btn} onClick={() => setStep((s) => Math.min(last, s + 1))}>下一步 ▶</button>
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className={btn} aria-label="速度">
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
          </select>
          <input type="range" min={0} max={last} value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            className="flex-1 accent-indigo-500" aria-label="步驟" />
          <span className="text-xs text-slate-500">{step}/{last}</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          圖例：<span className="text-cyan-400">cyan</span>＝正在比較、
          <span className="text-red-400">紅</span>＝交換中、
          <span className="text-green-400">綠</span>＝已就緒區
        </p>
      </div>
      <div className="card p-3 text-xs">
        <div className="mb-1 font-semibold text-sm">目前狀態</div>
        <p className="mb-2 text-slate-600 dark:text-slate-300">{cur.desc}</p>
        <table className="w-full">
          <tbody>
            <tr><td className="text-slate-500">輪次 (pass)</td><td>{cur.pass < 0 ? "—" : cur.pass}</td></tr>
            <tr><td className="text-slate-500">比較次數</td><td>{cur.c}</td></tr>
            <tr><td className="text-slate-500">交換次數</td><td>{cur.s}</td></tr>
            <tr><td className="text-slate-500">已就緒區</td>
              <td>{cur.sorted_from > 0 ? `index ≥ ${cur.sorted_from}` : "全部"}</td></tr>
          </tbody>
        </table>
        {cur.t === "done" && (
          <p className="mt-2 font-semibold text-green-500">
            完成：{cur.arr.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
