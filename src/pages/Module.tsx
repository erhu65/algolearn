import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
  loadIndex, loadMd, loadModule, markSectionDone, sectionDone,
} from "../utils/content";
import { AlgoTrace, IndexEntry, ModuleMeta, QuizQuestion } from "../types";
import MdDoc from "../components/MdDoc";
import VideoEmbed from "../components/VideoEmbed";
import DijkstraSim from "../components/DijkstraSim";
import ArraySim from "../components/ArraySim";
import GraphTraverseSim from "../components/GraphTraverseSim";
import StackSim from "../components/StackSim";
import SynchronizedCode from "../components/SynchronizedCode";
import QuizBlock from "../components/QuizBlock";
import KnowledgeGraph from "../components/KnowledgeGraph";
import StoryIntroduction from "../components/StoryIntroduction";
import ComplexityVisualizer, { type CurveId } from "../components/ComplexityVisualizer";
import { TracePlayerProvider } from "../components/TracePlayer";

// 13 learning blocks of one module; page = flexible 2–4 column grid,
// blocks reorderable by drag & drop (one-to-one swap), persisted locally.
const SEC: { id: string; zh: string; stage?: string }[] = [
  { id: "story", zh: "故事開場", stage: "Stage 1 · 問題介紹" },
  { id: "video", zh: "原始影片" },
  { id: "objectives", zh: "學習目標" },
  { id: "intuition", zh: "核心直覺", stage: "Stage 2 · 建立直覺" },
  { id: "simulator", zh: "互動模擬器", stage: "Stage 3–6 · 視覺示範＋逐步引導＋預測＋輪次總結" },
  { id: "algorithm", zh: "演算法解析", stage: "Stage 7 · 正式演算法" },
  { id: "lab", zh: "程式對照", stage: "Stage 7 · 程式實作" },
  { id: "complexity", zh: "複雜度分析", stage: "Stage 8 · 效能" },
  { id: "quiz", zh: "練習與測驗", stage: "Stage 9 · 練習" },
  { id: "summary", zh: "學習總結", stage: "Stage 10 · 總結" },
  { id: "knowledge", zh: "知識圖譜" },
  { id: "notes", zh: "學習單" },
  { id: "further", zh: "延伸學習" },
];

const COMPLEXITY_CURVE: Record<string, CurveId> = {
  "bubble-sort": "n2",
  dijkstra: "nlogn",
};

const layoutKey = (cat: string, id: string) => `algolearn-layout-${cat}-${id}`;
const heightsKey = (cat: string, id: string) => `algolearn-heights-${cat}-${id}`;
const DEFAULT_H = 480;
const sanitize = (raw: unknown): string[] => {
  const ids = SEC.map((s) => s.id);
  const arr = Array.isArray(raw)
    ? (raw as unknown[]).filter((x): x is string => ids.includes(x as string))
    : [];
  return [...arr, ...ids.filter((i) => !arr.includes(i))];
};

function Section({ sid, children, height, dragging, dragOver, onDragStartCard, onDragEndCard, onDropCard, onEnterCard, onLeaveCard, onHeight }: {
  sid: string; children: ReactNode; height?: number; dragging?: boolean; dragOver?: boolean;
  onDragStartCard?: () => void; onDragEndCard?: () => void; onDropCard?: () => void;
  onEnterCard?: () => void; onLeaveCard?: () => void; onHeight?: (h: number) => void;
}) {
  const startResize = (e: React.PointerEvent) => {
    e.preventDefault();
    const el = e.currentTarget as HTMLElement;
    try { el.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
    const startY = e.clientY;
    const sec = el.closest("section") as HTMLElement;
    const startH = sec.getBoundingClientRect().height;
    const move = (ev: PointerEvent) => {
      onHeight?.(Math.max(180, Math.round(startH + ev.clientY - startY)));
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };
  const meta = SEC.find((s) => s.id === sid)!;
  const { cat = "", id = "" } = useParams();
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((x) => x + 1);
    window.addEventListener("algolearn-progress", f);
    return () => window.removeEventListener("algolearn-progress", f);
  }, []);
  const done = sectionDone(cat, id, sid);
  return (
    <section id={sid}
      style={{ height: height ?? DEFAULT_H }}
      onDragOver={(e) => { if (onDropCard) e.preventDefault(); }}
      onDragEnter={(e) => { if (onEnterCard) { e.preventDefault(); onEnterCard(); } }}
      onDragLeave={(e) => {
        if (onLeaveCard && !(e.currentTarget.contains(e.relatedTarget as Node))) onLeaveCard();
      }}
      onDrop={(e) => { if (onDropCard) { e.preventDefault(); onDropCard(); } }}
      className={`card scroll-mt-20 flex flex-col overflow-hidden p-4 ${
        dragging ? "opacity-60 ring-2 ring-indigo-500"
          : dragOver ? "ring-2 ring-amber-400" : ""
      }`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <button draggable
            onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; onDragStartCard?.(); }}
            onDragEnd={() => onDragEndCard?.()}
            title="拖曳以與其他區塊交換位置"
            className="shrink-0 cursor-grab rounded px-1 text-slate-400 hover:text-indigo-500 active:cursor-grabbing">⠿</button>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">{meta.zh}</h2>
            {meta.stage && (
              <div className="truncate text-xs font-medium tracking-wide text-indigo-400 dark:text-indigo-300">
                {meta.stage}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={() => markSectionDone(cat, id, sid)}
          className={`shrink-0 rounded-full px-3 py-1 text-xs ${
            done
              ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
              : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800"
          }`}>
          {done ? "✓ 已熟練" : "標記已學"}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">{children}</div>
      <div
        onPointerDown={startResize}
        title="拖曳調整區塊高度"
        className="mt-2 flex shrink-0 cursor-ns-resize items-center justify-center rounded bg-slate-200/70 py-1 hover:bg-slate-300/70 dark:bg-slate-700/60 dark:hover:bg-slate-600/60">
        <span className="h-1 w-12 rounded-full bg-slate-400 dark:bg-slate-500" />
      </div>
    </section>
  );
}

export default function Module() {
  const { cat = "", id = "" } = useParams();
  const [data, setData] = useState<{
    base: string; meta: ModuleMeta; trace: AlgoTrace | null;
    quiz: QuizQuestion[] | null;
  } | null>(null);
  const [mds, setMds] = useState<Record<string, string>>({});
  const [index, setIndex] = useState<IndexEntry[]>([]);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<string[] | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [overSid, setOverSid] = useState<string | null>(null);
  const [heights, setHeights] = useState<Record<string, number> | null>(null);
  const dragRef = useRef<string | null>(null);

  useEffect(() => {
    setErr("");
    setData(null);
    loadModule(cat, id)
      .then(async (d) => {
        setData(d);
        const rec: Record<string, string> = {};
        await Promise.all(
          ["story", "concepts", "algorithm", "complexity", "summary"].map((n) =>
            loadMd(d.base, n).then((t) => { rec[n] = t; }).catch(() => {}))
        );
        setMds(rec);
      })
      .catch((e) => setErr(String(e)));
    loadIndex().then(setIndex).catch(() => {});
  }, [cat, id]);

  useEffect(() => {
    let raw: unknown = null;
    try { raw = JSON.parse(localStorage.getItem(layoutKey(cat, id)) || "null"); }
    catch { raw = null; }
    setOrder(sanitize(raw));
  }, [cat, id]);
  useEffect(() => {
    if (order) localStorage.setItem(layoutKey(cat, id), JSON.stringify(order));
  }, [order, cat, id]);

  useEffect(() => {
    let raw: unknown = null;
    try { raw = JSON.parse(localStorage.getItem(heightsKey(cat, id)) || "null"); }
    catch { raw = null; }
    setHeights(raw && typeof raw === "object" ? (raw as Record<string, number>) : null);
  }, [cat, id]);
  useEffect(() => {
    if (heights) localStorage.setItem(heightsKey(cat, id), JSON.stringify(heights));
  }, [heights, cat, id]);

  const swap = (target: string) => {
    const d = dragRef.current;
    dragRef.current = null;
    setDragging(null);
    if (!d || d === target) return;
    setOrder((o) => {
      if (!o) return o;
      const i = o.indexOf(d);
      const j = o.indexOf(target);
      if (i < 0 || j < 0) return o;
      const nx = [...o];
      [nx[i], nx[j]] = [nx[j], nx[i]];
      return nx;
    });
  };
  const resetLayout = () => {
    localStorage.removeItem(layoutKey(cat, id));
    localStorage.removeItem(heightsKey(cat, id));
    setHeights(null);
    setOrder(SEC.map((s) => s.id));
  };

  const related = useMemo(() => {
    if (!data) return [];
    const tags = new Set(data.meta.tags);
    return index
      .filter((e) => e.id !== id)
      .map((e) => ({ e, ov: e.tags.filter((t) => tags.has(t)).length }))
      .filter((x) => x.ov > 0)
      .sort((a, b) => b.ov - a.ov)
      .slice(0, 4);
  }, [data, index, id]);

  if (err) return <p className="text-sm text-red-500">載入失敗：{err}</p>;
  if (!data) return <p className="text-sm text-slate-500">載入中…</p>;
  const { meta, trace, quiz, base } = data;
  const doneCount = SEC.filter((s) => sectionDone(cat, id, s.id)).length;
  const pct = Math.round((doneCount / SEC.length) * 100);

  const downloadNotes = () => {
    const parts = [
      `# ${meta.title_zh}（${meta.title}）學習單`,
      mds.story || "", mds.concepts || "", mds.algorithm || "",
      mds.complexity || "", mds.summary || "",
      "## 複習清單",
      ...meta.learning_objectives.map((o) => `- [ ] ${o}`),
    ].join("\n\n");
    const url = URL.createObjectURL(new Blob([parts], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${meta.id}_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
    markSectionDone(cat, id, "notes");
  };

  const S = (sid: string, children: ReactNode) => (
    <Section sid={sid} height={heights?.[sid]} onHeight={(h) => setHeights((p) => ({ ...(p || {}), [sid]: h }))} dragging={dragging === sid} dragOver={overSid === sid}
      onDragStartCard={() => { dragRef.current = sid; setDragging(sid); }}
      onDragEndCard={() => { setDragging(null); setOverSid(null); }}
      onDropCard={() => { setOverSid(null); swap(sid); }}
      onEnterCard={() => setOverSid(sid)}
      onLeaveCard={() => setOverSid((c) => (c === sid ? null : c))}>
      {children}
    </Section>
  );

  const blocks: Record<string, ReactNode> = {
    story: S("story", <StoryIntroduction md={mds.story || "*（尚未生成）*"} />),
    video: S("video", <>
      <VideoEmbed src={meta.source_video} title={meta.video_title || meta.title_zh} />
      <p className="mt-2 text-xs text-slate-500">
        頻道：{meta.channel || "—"} ·{" "}
        <a className="underline" href={meta.source_video} target="_blank" rel="noreferrer">
          原始影片連結
        </a>
      </p>
    </>),
    objectives: S("objectives", <>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {meta.learning_objectives.map((o) => <li key={o}>{o}</li>)}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        先備知識：{meta.prerequisites.join("、") || "無"}
      </p>
    </>),
    intuition: S("intuition", <MdDoc md={mds.concepts || "*（尚未生成）*"} />),
    simulator: S("simulator", trace ? (
      meta.simulator === "stack" ? <StackSim />
        : meta.simulator === "bubble" ? <ArraySim />
        : meta.simulator === "bfsdfs" ? <GraphTraverseSim />
        : <DijkstraSim />
    ) : (
      <p className="text-sm text-slate-500">本課尚無互動模擬器。</p>
    )),
    algorithm: S("algorithm", <MdDoc md={mds.algorithm || "*（尚未生成）*"} />),
    lab: S("lab", <SynchronizedCode base={base} py={meta.assets.example_py} js={meta.assets.example_js} />),
    complexity: S("complexity", <>
      <MdDoc md={mds.complexity || "*（尚未生成）*"} />
      <div className="mt-4">
        <ComplexityVisualizer highlight={COMPLEXITY_CURVE[meta.id]} />
      </div>
    </>),
    quiz: S("quiz", quiz ? <QuizBlock questions={quiz} />
      : <p className="text-sm text-slate-500">本課尚無測驗。</p>),
    summary: S("summary", <MdDoc md={mds.summary || "*（尚未生成）*"} />),
    knowledge: S("knowledge", <KnowledgeGraph url={`${base}/knowledge-graph.json`} />),
    notes: S("notes", <button onClick={downloadNotes}
      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500">
      ⬇ 下載 Markdown 學習單
    </button>),
    further: S("further", <>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {related.map(({ e }) => (
          <li key={e.id}>
            <Link className="text-indigo-500 underline" to={`/module/${e.category}/${e.id}`}>
              {e.title_zh}
            </Link>
            <span className="text-xs text-slate-400">（共同標籤 {e.tags.length}）</span>
          </li>
        ))}
        {related.length === 0 && <li className="text-slate-500">尚無相關教材。</li>}
      </ul>
    </>),
  };

  const grid = (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      {(order || SEC.map((s) => s.id)).map((sid) => blocks[sid]).filter(Boolean)}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-0">
          <div className="text-lg font-bold">{meta.title_zh}</div>
          <div className="flex flex-wrap gap-1">
            {meta.tags.map((t) => (
              <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500 dark:bg-slate-800">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="h-1.5 min-w-32 flex-1 rounded bg-slate-200 dark:bg-slate-700">
          <div className="h-1.5 rounded bg-indigo-500" style={{ width: pct + "%" }} />
        </div>
        <span className="text-xs text-slate-500">{pct}%</span>
        <button onClick={resetLayout}
          className="rounded-lg border border-slate-300 px-3 py-1 text-xs hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800">
          重設排版
        </button>
        <span className="text-xs text-slate-400">拖曳 ⠿ 可交換區塊位置</span>
      </div>
      {trace ? <TracePlayerProvider trace={trace}>{grid}</TracePlayerProvider> : grid}
    </div>
  );
}
