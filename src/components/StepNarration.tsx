import { useTracePlayer } from "./TracePlayer";

/**
 * StepNarration — explains the current step in plain language, four things:
 * A. what is happening  B. why  C. what happens next  D. what to remember.
 * Plus the action badge, round number and the technical term being used.
 */
const ACTION_COLOR: Record<string, string> = {
  init: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
  cmp: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  swap: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  passend: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  done: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  select: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  relax: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  confirm: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  path: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
};

const CONCEPT_ZH: Record<string, string> = {
  "adjacent-comparison": "相鄰比較 Adjacent Comparison",
  swap: "交換 Swap",
  pass: "輪 Pass",
  "sorted-portion": "已就緒區 Sorted Portion",
  "early-termination": "提前結束 Early Termination",
  invariant: "循環不變量 Invariant",
  stability: "穩定性 Stability",
  relaxation: "鬆弛 Relaxation",
  finalized: "確定 Finalized",
  frontier: "邊界 Frontier",
  predecessor: "前驅 Predecessor",
  greedy: "貪心選擇 Greedy Choice",
};

function Field({
  icon,
  label,
  text,
  highlight,
}: {
  icon: string;
  label: string;
  text?: string;
  highlight?: boolean;
}) {
  if (!text) return null;
  return (
    <div
      className={`flex gap-2 rounded-lg p-2 text-sm ${
        highlight
          ? "bg-amber-50 dark:bg-amber-950/30"
          : "bg-slate-50 dark:bg-slate-800/40"
      }`}
    >
      <span aria-hidden>{icon}</span>
      <div className="min-w-0">
        <span className="mr-1 font-semibold text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className="text-slate-700 dark:text-slate-200">{text}</span>
      </div>
    </div>
  );
}

export default function StepNarration() {
  const { cur } = useTracePlayer();
  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            ACTION_COLOR[cur.action] || ACTION_COLOR.init
          }`}
        >
          {cur.action_zh}
        </span>
        {cur.phase > 0 && (
          <span className="text-xs text-slate-500">第 {cur.phase} 輪</span>
        )}
        {cur.concept && (
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            術語：{CONCEPT_ZH[cur.concept] || cur.concept}
          </span>
        )}
      </div>
      <Field icon="🔍" label="正在發生：" text={cur.narration} />
      <Field icon="🤔" label="為什麼：" text={cur.why} />
      <Field icon="⏭" label="接著會：" text={cur.result} />
      <Field icon="💡" label="要記住：" text={cur.remember} highlight />
    </div>
  );
}