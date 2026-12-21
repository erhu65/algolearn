import { useEffect, useRef } from "react";
import { useTracePlayer } from "./TracePlayer";

/** Execution history — every step, click to jump, current one highlighted. */
export default function StepHistory() {
  const { trace, step, goto } = useTracePlayer();
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = boxRef.current?.querySelector("[data-current='true']");
    el?.scrollIntoView({ block: "nearest" });
  }, [step]);
  return (
    <div className="card p-3">
      <div className="mb-1 text-xs font-semibold text-slate-500">
        執行歷史（點擊跳轉）
      </div>
      <div ref={boxRef} className="max-h-44 space-y-0.5 overflow-y-auto pr-1">
        {trace.steps.map((s, i) => (
          <button
            key={s.id}
            data-current={i === step}
            onClick={() => goto(i)}
            className={`block w-full truncate rounded px-2 py-0.5 text-left text-xs ${
              i === step
                ? "bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : i < step
                  ? "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  : "text-slate-400 opacity-60"
            }`}
          >
            {s.id}. {s.action_zh}
            {s.node ? ` ${s.node}` : (s.a ?? -1) >= 0 ? ` [${s.a},${s.b}]` : ""}
          </button>
        ))}
      </div>
    </div>
  );
}