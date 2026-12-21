import { useEffect, useState } from "react";
import { Prediction } from "../types";

/**
 * PredictionChallenge — at meaningful decision points, ask the learner to
 * predict what happens next. After answering: reveal the result, explain why,
 * explain common misconceptions, and allow another attempt when wrong.
 */
export default function PredictionChallenge({
  prediction,
}: {
  prediction: Prediction;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  useEffect(() => {
    setPicked(null);
    setWrong([]);
  }, [prediction.after, prediction.question]);

  const correct = picked === prediction.answer;
  const optBtn = (i: number) => {
    const base = "rounded-lg border px-3 py-2 text-left text-sm transition ";
    const isAns = i === prediction.answer;
    if (picked != null && correct) {
      if (isAns)
        return (
          base +
          "border-green-500 bg-green-50 font-medium text-green-700 dark:bg-green-950 dark:text-green-300"
        );
      return base + "border-slate-200 text-slate-400 dark:border-slate-700";
    }
    if (picked === i)
      return (
        base +
        "border-rose-400 bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300"
      );
    if (wrong.includes(i))
      return (
        base +
        "border-rose-200 text-rose-300 line-through dark:border-rose-900 dark:text-rose-400"
      );
    return (
      base +
      "border-slate-300 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-600 dark:hover:bg-slate-800"
    );
  };

  return (
    <div className="rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/60 p-4 dark:border-indigo-800 dark:bg-indigo-950/20">
      <div className="mb-2 text-sm font-bold text-indigo-600 dark:text-indigo-300">
        🔮 預測挑戰 — 先猜答案，再按「下一步」验证
      </div>
      <p className="mb-3 text-sm font-medium">{prediction.question}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {prediction.options.map((op, i) => (
          <button
            key={i}
            className={optBtn(i)}
            onClick={() => {
              if (picked != null && correct) return;
              setPicked(i);
              if (i !== prediction.answer)
                setWrong((w) => (w.includes(i) ? w : [...w, i]));
            }}
          >
            {String.fromCharCode(65 + i)}. {op}
          </button>
        ))}
      </div>
      {picked != null && correct && (
        <div className="mt-3 rounded-lg bg-green-50 p-3 text-sm dark:bg-green-950/40">
          <p className="font-semibold text-green-700 dark:text-green-300">
            ✅ 答对了！
          </p>
          <p className="mt-1 text-slate-700 dark:text-slate-200">
            {prediction.explain}
          </p>
          {prediction.misconception && (
            <p className="mt-1 text-xs text-slate-500">
              ⚠ 常見誤解：{prediction.misconception}
            </p>
          )}
        </div>
      )}
      {picked != null && !correct && (
        <div className="mt-3 rounded-lg bg-rose-50 p-3 text-sm dark:bg-rose-950/40">
          <p className="font-semibold text-rose-600 dark:text-rose-300">
            ❌ 再想想 — 按「上一步」回去观察，或选别的选项。
          </p>
          {prediction.misconception && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              提示（常見誤解）：{prediction.misconception}
            </p>
          )}
          <button
            onClick={() => setPicked(null)}
            className="mt-2 rounded-lg border border-rose-300 px-3 py-1 text-xs text-rose-600 hover:bg-rose-100 dark:border-rose-800 dark:text-rose-300"
          >
            再試一次
          </button>
        </div>
      )}
    </div>
  );
}