import { useTracePlayer } from "./TracePlayer";

/** Manual playback controls — mandatory for every visualization. */
export default function PlaybackControls() {
  const { step, last, playing, speed, goto, next, prev, restart, togglePlay, setSpeed } =
    useTracePlayer();
  const btn =
    "rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={btn} onClick={restart}>⏮ 重來</button>
      <button className={btn} onClick={prev}>◀ 上一步</button>
      <button className={btn} onClick={togglePlay}>
        {playing ? "⏸ 暫停" : "▶ 播放"}
      </button>
      <button className={btn} onClick={next}>下一步 ▶</button>
      <select
        value={speed}
        onChange={(e) => setSpeed(Number(e.target.value))}
        className={btn}
        aria-label="播放速度"
      >
        <option value={0.5}>0.5×</option>
        <option value={1}>1×</option>
        <option value={2}>2×</option>
      </select>
      <input
        type="range"
        min={0}
        max={last}
        value={step}
        onChange={(e) => goto(Number(e.target.value))}
        className="min-w-24 flex-1 accent-indigo-500"
        aria-label="步驟"
      />
      <span className="text-xs text-slate-500">{step}/{last}</span>
    </div>
  );
}