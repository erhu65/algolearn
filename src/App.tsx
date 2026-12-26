import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Module from "./pages/Module";

function ThemeToggle() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("algolearn-theme") === "dark"
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("algolearn-theme", dark ? "dark" : "light");
  }, [dark]);
  return (
    <button
      onClick={() => setDark(!dark)}
      className="rounded-full border border-slate-300 px-3 py-1 text-sm dark:border-slate-600"
      aria-label="切換深淺模式"
    >
      {dark ? "🌙 暗" : "☀️ 亮"}
    </button>
  );
}

export default function App() {
  const loc = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-[#0b0e14]/85">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-bold tracking-tight">
            資料結構與演算法學習平臺{" "}
            <span className="font-semibold text-indigo-500">AlgoLearn</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="hover:text-indigo-500">
              首頁
            </Link>
            <Link to="/modules" className="hover:text-indigo-500">
              全部教材
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6">
        <Routes key={loc.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/modules" element={<Home listOnly />} />
          <Route path="/module/:cat/:id" element={<Module />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-slate-800">
        AlgoLearn — AI 驅動的互動式資料結構與演算法教材 · 內容以 CC 授權分享 · 影片為外部參考
      </footer>
    </div>
  );
}
