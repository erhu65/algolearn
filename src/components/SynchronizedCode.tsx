import { useEffect, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { useTracePlayerOptional } from "./TracePlayer";

/**
 * SynchronizedCode — Stage 7 (Code Connection).
 * Shows the reference implementation with the CURRENT execution step's source
 * line highlighted, driven by the same trace that drives the simulator.
 * JS examples run safely in a sandboxed Web Worker.
 */
export default function SynchronizedCode({
  base,
  py,
  js,
}: {
  base: string;
  py?: string;
  js?: string;
}) {
  const player = useTracePlayerOptional();
  const [tab, setTab] = useState<"python" | "js">("python");
  const [code, setCode] = useState("");
  const [out, setOut] = useState("");
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const edRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const monoRef = useRef<any>(null);
  const decIdsRef = useRef<string[]>([]);
  const revealedRef = useRef(-1);

  useEffect(() => {
    const f = tab === "python" ? py || "dijkstra.py" : js || "dijkstra.js";
    fetch(`${base}/examples/${f}`, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then(setCode)
      .catch(() => setCode("// 範例載入失敗"));
  }, [base, tab, py, js]);

  const onMount: OnMount = (ed, monaco) => {
    edRef.current = ed;
    monoRef.current = monaco;
    setReady(true);
  };

  const cur = player?.cur;
  const line = cur ? (tab === "python" ? cur.codeLine : cur.codeLineJs) : undefined;

  // highlight the line this step executes (same trace as the simulator)
  useEffect(() => {
    const ed = edRef.current;
    const monaco = monoRef.current;
    if (!ed || !monaco || !ready) return;
    const decs =
      line && line >= 1
        ? [
            {
              range: new monaco.Range(line, 1, line, 1),
              options: {
                isWholeLine: true,
                className: "algolearn-sync-line",
                glyphMarginClassName: "algolearn-sync-glyph",
              },
            },
          ]
        : [];
    decIdsRef.current = ed.deltaDecorations(decIdsRef.current, decs);
    if (line && line !== revealedRef.current) {
      ed.revealLineInCenter(line);
      revealedRef.current = line;
    }
  }, [line, ready]);

  const runJS = () => {
    const harness =
      "const __logs=[];console.log=(...a)=>__logs.push(a.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' '));" +
      "try{" +
      code +
      "\n;postMessage({ok:true,logs:__logs});}catch(e){postMessage({ok:false,err:String(e)});}\n";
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
      <div className="mb-2 flex flex-wrap items-center gap-2">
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
          <button
            onClick={runJS}
            className={`${btn} bg-green-600 text-white hover:bg-green-500`}
          >
            ▶ 在沙盒 Worker 執行
          </button>
        )}
        {player && cur && (
          <span className="ml-auto rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            ▶ 模擬器第 {cur.id} 步 · {cur.action_zh}
            {line ? ` → 高亮第 ${line} 行` : ""}
          </span>
        )}
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
        <Editor
          height="340px"
          language={tab === "python" ? "python" : "javascript"}
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v || "")}
          onMount={onMount}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
            glyphMargin: true,
          }}
        />
      </div>
      {out && (
        <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-green-300">
          {out}
        </pre>
      )}
      <p className="mt-2 text-xs text-slate-500">
        {player &&
          "播放上方模擬器時，高亮列會跟隨執行位置 — 對照「視覺化动作 ↔ 程式码」。"}
        Python 範例請在本機執行（靜態網站不執行任意程式碼）；JS 範例在瀏覽器沙盒
        Worker 中安全執行，無法存取 DOM 或網路。
      </p>
    </div>
  );
}