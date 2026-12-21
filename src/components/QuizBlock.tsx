import { useState } from "react";
import { QuizQuestion } from "../types";

const norm = (s: string) => s.trim().toLowerCase();

export default function QuizBlock({ questions }: { questions: QuizQuestion[] }) {
  const [ans, setAns] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const score = questions.filter(
    (q) => norm(ans[q.id] || "") === norm(String(q.answer))
  ).length;

  const set = (id: string, v: string) =>
    setAns((a) => ({ ...a, [id]: v }));

  return (
    <div className="space-y-4">
      {questions.map((q, qi) => {
        const ok = norm(ans[q.id] || "") === norm(String(q.answer));
        return (
          <div key={q.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-2 text-sm font-medium">
              {qi + 1}. {q.question}
              <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800">
                {q.difficulty}
              </span>
            </div>
            {q.options && q.options.length > 0 ? (
              <div className="space-y-1">
                {q.options.map((o, oi) => (
                  <label key={oi} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={q.id}
                      value={String.fromCharCode(65 + oi)}
                      checked={ans[q.id] === String.fromCharCode(65 + oi)}
                      onChange={(e) => set(q.id, e.target.value)}
                    />
                    {String.fromCharCode(65 + oi)}. {o}
                  </label>
                ))}
              </div>
            ) : q.type === "tf" ? (
              <div className="flex gap-4 text-sm">
                {[true, false].map((b) => (
                  <label key={String(b)} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={q.id}
                      value={String(b)}
                      checked={ans[q.id] === String(b)}
                      onChange={(e) => set(q.id, e.target.value)}
                    />
                    {b ? "true（對）" : "false（錯）"}
                  </label>
                ))}
              </div>
            ) : (
              <input
                value={ans[q.id] || ""}
                onChange={(e) => set(q.id, e.target.value)}
                placeholder={q.type === "trace" ? "輸入追蹤結果（逗號分隔）" : "簡答"}
                className="w-full rounded border border-slate-300 bg-transparent px-3 py-1.5 text-sm dark:border-slate-600"
              />
            )}
            {submitted && (
              <div className={`mt-2 rounded p-2 text-xs ${
                ok ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                   : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"}`}>
                {ok ? "✓ 答對" : `✗ 正確答案：${q.answer}`} — {q.explain}
              </div>
            )}
          </div>
        );
      })}
      <div className="flex gap-3">
        {!submitted ? (
          <button
            onClick={() => setSubmitted(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500"
          >
            提交答案
          </button>
        ) : (
          <>
            <span className="self-center text-sm">
              得分：{score} / {questions.length}
            </span>
            <button
              onClick={() => { setSubmitted(false); setAns({}); }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600"
            >
              重做
            </button>
          </>
        )}
      </div>
    </div>
  );
}
