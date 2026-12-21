import { useEffect, useMemo, useState, type ReactNode } from "react";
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

// The module page IS the 10-stage learning experience (progressive
// disclosure): story → intuition → visual → guided steps → prediction →
// formal algorithm → code → complexity → practice → summary.
const SEC: { id: string; zh: string; stage?: string }[] = [
  { id: "story", zh: "故事開場", stage: "Stage 1 · 問題介紹" },
  { id: "video", zh: "原始影片" },
  { id: "objectives", zh: "學習目標" },
  { id: "intuition", zh: "核心直覺", stage: "Stage 2 · 建立直覺" },
  {
    id: "simulator",
    zh: "互動模擬器",
    stage: "Stage 3–6 · 視覺示範＋逐步引導＋預測＋輪次總結",
  },
  { id: "algorithm", zh: "演算法解析", stage: "Stage 7 · 正式演算法" },
  { id: "lab", zh: "程式對照", stage: "Stage 7 · 程式實作" },
  { id: "complexity", zh: "複雜度分析", stage: "Stage 8 · 效能" },
  { id: "quiz", zh: "練習與測驗", stage: "Stage 9 · 練習" },
  { id: "summary", zh: "學習總結", stage: "Stage 10 · 總結" },
  { id: "knowledge", zh: "知識圖譜" },
  { id: "notes", zh: "學習單" },
  { id: "further", zh: "延伸學習" },
];

// which growth curve to emphasize per module
const COMPLEXITY_CURVE: Record<string, CurveId> = {
  "bubble-sort": "n2",
  dijkstra: "nlogn",
};

function Section({ sid, children }: { sid: string; children: ReactNode }) {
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
    <section id={sid} className="card scroll-mt-20 p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">{meta.zh}</h2>
          {meta.stage && (
            <div className="text-[11px] font-medium tracking-wide text-indigo-400 dark:text-indigo-300">
              {meta.stage}
            </div>
          )}
        </div>
        <button
          onClick={() => markSectionDone(cat, id, sid)}
          className={`shrink-0 rounded-full px-3 py-1 text-xs ${
            done
              ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
              : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800"
          }`}
        >
          {done ? "✓ 已熟練" : "標記已學"}
        </button>
      </div>
      {children}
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
  useEffect(() => {
    setErr("");
    setData(null);
    loadModule(cat, id)
      .then(async (d) => {
        setData(d);
        const rec: Record<string, string> = {};
        await Promise.all(
          ["story", "concepts", "algorithm", "complexity", "summary"].map((n) =>
            loadMd(d.base, n)
              .then((t) => { rec[n] = t; })
              .catch(() => {})
          )
        );
        setMds(rec);
      })
      .catch((e) => setErr(String(e)));
    loadIndex().then(setIndex).catch(() => {});
  }, [cat, id]);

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

  const go = (sid: string) => () =>
    document.getElementById(sid)?.scrollIntoView({ behavior: "smooth", block: "start" });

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

  const body = (
    <>
      <Section sid="story">
        <StoryIntroduction md={mds.story || "*（尚未生成）*"} />
      </Section>
      <Section sid="video">
        <VideoEmbed src={meta.source_video} title={meta.video_title || meta.title_zh} />
        <p className="mt-2 text-xs text-slate-500">
          頻道：{meta.channel || "—"} ·{" "}
          <a className="underline" href={meta.source_video} target="_blank" rel="noreferrer">
            原始影片連結
          </a>
        </p>
      </Section>
      <Section sid="objectives">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {meta.learning_objectives.map((o) => <li key={o}>{o}</li>)}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          先備知識：{meta.prerequisites.join("、") || "無"}
        </p>
      </Section>
      <Section sid="intuition">
        <MdDoc md={mds.concepts || "*（尚未生成）*"} />
      </Section>
      <Section sid="simulator">
        {trace ? (
          meta.simulator === "stack" ? <StackSim />
            : meta.simulator === "bubble" ? <ArraySim />
            : meta.simulator === "bfsdfs" ? <GraphTraverseSim />
            : <DijkstraSim />
        ) : (
          <p className="text-sm text-slate-500">本課尚無互動模擬器。</p>
        )}
      </Section>
      <Section sid="algorithm">
        <MdDoc md={mds.algorithm || "*（尚未生成）*"} />
      </Section>
      <Section sid="lab">
        <SynchronizedCode
          base={base}
          py={meta.assets.example_py}
          js={meta.assets.example_js}
        />
      </Section>
      <Section sid="complexity">
        <MdDoc md={mds.complexity || "*（尚未生成）*"} />
        <div className="mt-4">
          <ComplexityVisualizer highlight={COMPLEXITY_CURVE[meta.id]} />
        </div>
      </Section>
      <Section sid="quiz">
        {quiz ? (
          <QuizBlock questions={quiz} />
        ) : (
          <p className="text-sm text-slate-500">本課尚無測驗。</p>
        )}
      </Section>
      <Section sid="summary">
        <MdDoc md={mds.summary || "*（尚未生成）*"} />
      </Section>
      <Section sid="knowledge">
        <KnowledgeGraph url={`${base}/knowledge-graph.json`} />
      </Section>
      <Section sid="notes">
        <button onClick={downloadNotes}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500">
          ⬇ 下載 Markdown 學習單
        </button>
      </Section>
      <Section sid="further">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {related.map(({ e }) => (
            <li key={e.id}>
              <Link className="text-indigo-500 underline"
                to={`/module/${e.category}/${e.id}`}>
                {e.title_zh}
              </Link>
              <span className="text-xs text-slate-400">（共同標籤 {e.tags.length}）</span>
            </li>
          ))}
          {related.length === 0 && <li className="text-slate-500">尚無相關教材。</li>}
        </ul>
      </Section>
    </>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)_190px]">
      <aside className="hidden lg:block">
        <div className="card sticky top-20 p-4 text-sm">
          <div className="mb-2 font-semibold">{meta.title_zh}</div>
          <div className="mb-3 h-1.5 w-full rounded bg-slate-200 dark:bg-slate-700">
            <div className="h-1.5 rounded bg-indigo-500" style={{ width: pct + "%" }} />
          </div>
          <nav className="space-y-1">
            {SEC.map((s) => (
              <button key={s.id} onClick={go(s.id)}
                 className="block w-full text-left text-slate-600 hover:text-indigo-500 dark:text-slate-400">
                {sectionDone(cat, id, s.id) ? "✓ " : ""}{s.zh}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        {trace ? (
          <TracePlayerProvider trace={trace}>{body}</TracePlayerProvider>
        ) : (
          body
        )}
      </div>

      <aside className="hidden lg:block">
        <div className="card sticky top-20 p-4 text-xs">
          <div className="mb-2 font-semibold">本頁目錄</div>
          {SEC.map((s) => (
            <button key={s.id} onClick={go(s.id)} className="block w-full py-0.5 text-left text-slate-500 hover:text-indigo-500">
              {s.zh}
            </button>
          ))}
          <div className="mt-3 mb-1 font-semibold">相關概念</div>
          {meta.tags.map((t) => (
            <span key={t} className="mr-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-slate-500 dark:bg-slate-800">
              {t}
            </span>
          ))}
        </div>
      </aside>
    </div>
  );
}