import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IndexEntry } from "../types";
import { loadIndex } from "../utils/content";

export const CATS = [
  { id: "algorithms", zh: "演算法" },
  { id: "data-structures", zh: "資料結構" },
  { id: "mathematics", zh: "數學" },
  { id: "cs", zh: "計算機科學" },
  { id: "ai", zh: "人工智慧" },
  { id: "ml", zh: "機器學習" },
  { id: "networks", zh: "電腦網路" },
  { id: "os", zh: "作業系統" },
  { id: "se", zh: "軟體工程" },
  { id: "system-design", zh: "系統設計" },
];

function Card({ e }: { e: IndexEntry }) {
  return (
    <Link
      to={`/module/${e.category}/${e.id}`}
      className="card block p-4 transition hover:border-indigo-400 hover:shadow-md"
    >
      <div className="mb-1 flex items-center gap-2 text-xs">
        <span className="rounded bg-indigo-100 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {CATS.find((c) => c.id === e.category)?.zh || e.category}
        </span>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {e.difficulty}
        </span>
      </div>
      <div className="text-base font-semibold">{e.title_zh}</div>
      <div className="text-xs text-slate-500">{e.title}</div>
      <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
        {e.description}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {e.tags.slice(0, 4).map((t) => (
          <span key={t} className="text-xs text-slate-400">
            #{t}
          </span>
        ))}
      </div>
    </Link>
  );
}

export default function Home({ listOnly = false }: { listOnly?: boolean }) {
  const [idx, setIdx] = useState<IndexEntry[] | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  useEffect(() => {
    loadIndex().then(setIdx).catch(() => setIdx([]));
  }, []);
  const filtered = useMemo(() => {
    let l = idx || [];
    if (cat) l = l.filter((e) => e.category === cat);
    if (q) {
      const s = q.toLowerCase();
      l = l.filter((e) =>
        (e.title + " " + e.title_zh + " " + e.tags.join(" ") + " " +
          e.description).toLowerCase().includes(s)
      );
    }
    return l;
  }, [idx, q, cat]);

  return (
    <div>
      {!listOnly && (
        <section className="card mb-6 p-6">
          <h1 className="text-2xl font-bold">
            把任何一支資料結構或演算法影片，變成<span className="text-indigo-500">互動式數位課本</span>
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            每支教材都沿著「問題 → 直覺 → 視覺化 → 互動探索 → 預測 → 演算法 → 程式碼 → 獨立解題」的動線設計：
            先用生活故事建立問題意識，再用可播放、可單步、可調速的互動模擬器觀察演算法行為，
            搭配逐步講解（正在發生／為什麼／接著會／要記住）、預測挑戰與輪次總結，
            最後連到與執行同步 highlight 的程式碼、複雜度視覺化、練習與學習總結。
          </p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜尋教材、標籤、關鍵字…"
            className="mt-4 w-full max-w-xl rounded-lg border border-slate-300 bg-transparent px-4 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-600"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(cat === c.id ? null : c.id)}
                className={`rounded-full px-3 py-1 text-xs ${
                  cat === c.id
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {c.zh}
              </button>
            ))}
          </div>
        </section>
      )}
      {!listOnly && (
        <section className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">最近新增</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(idx || []).slice(0, 3).map((e) => (
              <Card key={e.id} e={e} />
            ))}
          </div>
        </section>
      )}
      <section>
        <h2 className="mb-3 text-lg font-semibold">
          {listOnly ? "全部教材" : "教材目錄"}（{filtered.length}）
        </h2>
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500">
            {idx === null ? "載入中…" : "沒有符合的教材。"}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => (
            <Card key={e.id} e={e} />
          ))}
        </div>
      </section>
    </div>
  );
}
