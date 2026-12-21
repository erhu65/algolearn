# AlgoLearn 資料結構與演算法學習平台

AI 驅動的互動式教材平台：一支 YouTube 影片（或點名一個資料結構）→ 一份「10 階段學習體驗」的互動式數位課本
（故事開場＋核心直覺＋互動模擬器＋逐步講解＋預測挑戰＋同步 highlight 程式碼＋複雜度視覺化＋測驗＋知識圖譜＋學習單）。
純靜態前端（React＋Vite＋Tailwind＋GitHub Pages、HashRouter），無後端；學習進度存 LocalStorage。

## 教學方法論（Visual Guided Teaching）

每個模組固定沿著这个動線：

**問題 → 直覺 → 視覺化 → 逐步引導 → 預測 → 演算法 → 程式碼 → 複雜度 → 練習 → 總結**

頁面 section 順序：`story → video → objectives → intuition → simulator → algorithm → lab → complexity → quiz → summary → knowledge → notes → further`

核心規則（詳見 skill `algolearn-content-factory`）：
- Story First：開場用生活情境，不用定義/術語/程式碼
- 每個操作講四件事：正在發生／為什麼／接著會／要記住
- 動畫、講解、程式碼說明共用同一份 trace.json（Synchronized Execution Engine）→ 永不矛盾
- 視覺化一律互動式（播放/暫停/單步/調速/跳轉）＋預測挑戰＋輪次總結

## 結構

```
src/            React 前端
  components/
    TracePlayer.tsx        播放狀態唯一來源（context；prediction step 自動暫停）
    PlaybackControls.tsx   重來/上一步/播放暂停/下一步/速度/進度條
    StepNarration.tsx      what/why/result/remember 四欄講解＋術語 chip
    PredictionChallenge.tsx 預測挑戰（揭曉→explain→misconception→可重试）
    PassSummary.tsx        輪次總結
    StepHistory.tsx        執行歷史（點擊跳轉）
    SynchronizedCode.tsx   Monaco 行 highlight 跟隨模擬器＋JS Worker 沙盒
    ComplexityVisualizer.tsx n / n log n / n² 增長互動圖
    ArraySim / DijkstraSim / QuizBlock / KnowledgeGraph / MdDoc / VideoEmbed / StoryIntroduction
public/content/
  index.json              教材索引（搜尋、首頁、相關推薦）
  courses/<category>/<id>/
    metadata.json         模組後設資料
    story.md              故事開場（Stage 1）
    concepts.md           核心直覺（Stage 2，術語渐进引入）
    algorithm.md          正式演算法＋偽碼＋手跑範例（Stage 7）
    complexity.md         複雜度（Stage 8，講 WHY）
    summary.md            學習總結（Stage 10）
    trace.json            同步執行軌跡 v2（模擬器/講解/預測/總結/程式碼 highlight 共用）
    quiz.json             測驗題庫（beginner/intermediate/advanced＋explain）
    knowledge-graph.json  Mermaid 知識圖譜（可點擊節點）
    examples/             Python / JS 參考實作（已驗證輸出）
scripts/
  gen_trace.py            由參考實作產生 dijkstra trace.json v2
  gen_trace_bubble.py     由參考實作產生 bubble-sort trace.json v2
  verify_trace.py         trace 自動驗證（schema/狀態轉移/獨立重算/範例可執行）
.github/workflows/deploy.yml  push main → build → GitHub Pages
```

## trace.json v2（Synchronized Execution Engine）

單一結構化軌跡驅動所有教學元素：每個 step 帶
`id / phase / action / action_zh / narration / why / result / remember / concept / codeLine / codeLineJs`
＋演算法狀態（array 系：arr/a/b/sorted_from/counters；graph 系：dist/prev/visited/frontier/relax），
外加 `passes`（輪次總結）與 `predictions`（預測挑戰，`after` 錨定 step id）。
**軌跡一律由參考實作產生、经 verify_trace.py 驗證，勿手寫。**

## 新增教材（不改任何程式碼）

1. 建 `public/content/courses/<cat>/<id>/` 目錄，填 `metadata.json`（sections 用 10 階段順序）
2. 放 story/concepts/algorithm/complexity/summary.md、quiz.json、knowledge-graph.json、examples/
3. 用 `scripts/gen_trace*.py` 模式由**參考實作**產生 trace.json，再跑 `verify_trace.py`
4. 在 `public/content/index.json` 加一筆
5. commit push → Actions 自動 build＋deploy

## 模擬器原則

trace.json 由參考實作（Python/JS 已互驗輸出一致）驅動：視覺化、逐步講解、
預測挑戰、輪次總結、程式碼 highlight、測驗共用同一軌跡 → 不會互相矛盾。
視覺化永不與實際演算法矛盾（verify_trace.py 独立重算比對）。

## 部署

push 到 `main` → GitHub Actions build → deploy 到 GitHub Pages。
Pages 需為 **public repo**（free plan 限制）。
路由為 HashRouter：教材頁 URL 格式 `https://erhu65.github.io/algolearn/#/module/<cat>/<id>`。

## 內容工廠（AIW 端）

YouTube URL → yt-dlp 取 metadata/字幕 → 知識抽取 → 按 10 階段重組教學順序 →
生成各檔（trace 用參考實作產生＋驗證）→ push。憑證與 AIW 設定**永不進 repo**。