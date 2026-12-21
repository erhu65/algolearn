import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";

export default function CodeLab({ base, py, js }: { base: string; py?: string; js?: string }) {
  const [tab, setTab] = useState<"python" | "js">("python");
  const [code, setCode] = useState("");
  const [out, setOut] = useState("");
  useEffect(() => {
    const f = tab === "python" ? (py || "dijkstra.py") : (js || "dijkstra.js");
    fetch(`${base}/examples/${f}`, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then(setCode)
      .catch(() => setCode("// 範例載入失敗"));
  }, [base, tab, py, js]);

  const runJS = () => {
    const harness =
      "const __logs=[];console.log=(...a)=>__logs.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));" +
      "try{" + code + "\n;postMessage({ok:true,logs:__logs});}catch(e){postMessage({ok:false,err:String(e)});}";
    const url = URL.createObjectURL(new Blob([harness], { type: "text/javascript" }));
    const w = new Worker(url);
    w.onmessage = (ev) => {
      setOut(ev.data.ok ? ev.data.logs.join("\n") : "執行錯誤：" + ev.data.err);
      w.terminate();
      URL.revokeObjectURL(url);
    };
    w.onerror = (e) => setOut("Worker 錯誤：" + e.message);
  };

  const btn = "rounded-lg px-3 py-1 text-sm";
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <button
          onClick={() => setTab("python")}
          className={`${btn} ${tab === "python" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`}
        >
          Python
        </button>
        <button
          onClick={() => setTab("js")}
          className={`${btn} ${tab === "js" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800"}`}
        >
          JavaScript / TS
        </button>
        {tab === "js" && (
          <button onClick={runJS} className={`${btn} bg-green-600 text-white hover:bg-green-500`}>
            ▶ 在沙盒 Worker 執行
          </button>
        )}
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
        <Editor
          height="320px"
          language={tab === "python" ? "python" : "javascript"}
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v || "")}
          options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false }}
        />
      </div>
      {out && (
        <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-green-300">
          {out}
        </pre>
      )}
      <p className="mt-2 text-xs text-slate-500">
        {tab === "python"
          ? "Python 範例請在本機執行（靜態網站不執行任意使用者程式碼）；JS 範例在瀏覽器沙盒 Worker 中安全執行。"
          : "JS 在隔離的 Web Worker 執行，無法存取 DOM 或網路。"}
        複雜度：時間 O((V+E) log V)、空間 O(V)（二元heap 優先佇列）。
      </p>
    </div>
  );
}
