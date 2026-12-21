import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
  loadIndex, loadMd, loadModule, markSectionDone, sectionDone,
} from "../utils/content";
import { IndexEntry, ModuleMeta, QuizQuestion, Trace } from "../types";
import MdDoc from "../components/MdDoc";
import VideoEmbed from "../components/VideoEmbed";
import DijkstraSim from "../components/DijkstraSim";
import CodeLab from "../components/CodeLab";
import QuizBlock from "../components/QuizBlock";
import KnowledgeGraph from "../components/KnowledgeGraph";

const SEC: { id: string; zh: string }[] = [
  { id: "video", zh: "原始影片" },
  { id: "objectives", zh: "學習目標" },
  { id: "concepts", zh: "觀念講解" },
  { id: "algorithm", zh: "演算法逐步解析" },
  { id: "animation", zh: "動畫講解" },
  { id: "simulator", zh: "互動模擬器" },
  { id: "lab", zh: "程式 Lab" },
  { id: "complexity", zh: "複雜度分析" },
  { id: "knowledge", zh: "知識圖譜" },
  { id: "quiz", zh: "測驗與練習" },
  { id: "notes", zh: "學習單" },
  { id: "further", zh: "延伸學習" },
];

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
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold">{meta.zh}</h2>
        <button
          onClick={() => markSectionDone(cat, id, sid)}
          className={`rounded-full px-3 py-1 text-xs ${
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
    base: string; meta: ModuleMeta; trace: Trace | null;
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
          ["overview", "concepts", "algorithm", "complexity"].map((n) =>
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

  const downloadNotes = () => {
    const parts = [
      `# ${meta.title_zh}（${meta.title}）學習單`,
      mds.overview || "", mds.concepts || "", mds.algorithm || "",
      mds.complexity || "",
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
              <a key={s.id} href={`#${s.id}`}
                 className="block text-slate-600 hover:text-indigo-500 dark:text-slate-400">
                {sectionDone(cat, id, s.id) ? "✓ " : ""}{s.zh}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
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
        <Section sid="concepts">
          <MdDoc md={mds.concepts || "*（尚未生成）*"} />
        </Section>
        <Section sid="algorithm">
          <MdDoc md={mds.algorithm || "*（尚未生成）*"} />
        </Section>
        <Section sid="animation">
          {meta.assets.animation ? (
            <video src={meta.assets.animation} controls className="w-full rounded-lg" />
          ) : (
            <p className="text-sm text-slate-500">本課尚無動畫。</p>
          )}
        </Section>
        <Section sid="simulator">
          {trace ? (
            <DijkstraSim trace={trace} />
          ) : (
            <p className="text-sm text-slate-500">本課尚無互動模擬器。</p>
          )}
        </Section>
        <Section sid="lab">
          <CodeLab base={base} />
        </Section>
        <Section sid="complexity">
          <MdDoc md={mds.complexity || "*（尚未生成）*"} />
        </Section>
        <Section sid="knowledge">
          <KnowledgeGraph url={`${base}/knowledge-graph.json`} />
        </Section>
        <Section sid="quiz">
          {quiz ? (
            <QuizBlock questions={quiz} />
          ) : (
            <p className="text-sm text-slate-500">本課尚無測驗。</p>
          )}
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
      </div>

      <aside className="hidden lg:block">
        <div className="card sticky top-20 p-4 text-xs">
          <div className="mb-2 font-semibold">本頁目錄</div>
          {SEC.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="block py-0.5 text-slate-500 hover:text-indigo-500">
              {s.zh}
            </a>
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
