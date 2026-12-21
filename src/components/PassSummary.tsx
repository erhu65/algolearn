import { useTracePlayer } from "./TracePlayer";

/**
 * PassSummary — iteration summary (Stage 6). Shows what each completed round
 * accomplished. Visible when a round just ended (`passend`), when the next
 * round begins, or at the terminal step (`done` / `path`).
 */
export default function PassSummary() {
  const { trace, cur } = useTracePlayer();
  if (!trace.passes?.length) return null;
  const terminal = cur.action === "done" || cur.action === "path";
  const visible = trace.passes.filter(
    (p) =>
      p.phase < cur.phase ||
      (p.phase === cur.phase && cur.action === "passend") ||
      terminal
  );
  if (!visible.length) return null;
  return (
    <div className="space-y-2">
      {visible.map((p) => (
        <div
          key={p.phase}
          className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950/30"
        >
          <div className="mb-1 font-semibold text-emerald-700 dark:text-emerald-300">
            📋 {p.title} — 本輪完成了什麼
          </div>
          <ul className="list-disc space-y-0.5 pl-5 text-slate-700 dark:text-slate-200">
            {p.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}