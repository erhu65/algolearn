# AlgoLearn 演算法學習平台

AI 驅動的互動式演算法教材平台：一支 YouTube 影片 → 結構化數位課本
（觀念講解＋Manim 動畫＋D3 互動模擬器＋Monaco 程式 Lab＋測驗＋知識圖譜＋學習單）。
純靜態前端（React＋Vite＋Tailwind＋GitHub Pages），無後端；學習進度存 LocalStorage。

## 結構

```
src/            React 前端（pages/components/utils/types）
content/
  index.json    教材索引（搜尋、首頁、相關推薦的資料源）
  courses/<category>/<id>/
    metadata.json      模組後設資料（schema 見下）
    overview.md concepts.md algorithm.md complexity.md   講解（KaTeX 數學）
    trace.json         演算法執行軌跡（模擬器/動畫/講解共用同一份）
    quiz.json          測驗題庫
    knowledge-graph.json  Mermaid 知識圖譜（可點擊節點）
    examples/          Python / JS 參考實作（已驗證輸出）
    animations/        Manim 渲染 mp4
scripts/gen_trace.py  由參考實作產生 trace.json（保證模擬器＝真演算法）
.github/workflows/deploy.yml  push main → build → GitHub Pages
```

## 新增教材（不改任何程式碼）

1. 建 `content/courses/<cat>/<id>/` 目錄，填 `metadata.json`（schema 同 dijkstra 模組）
2. 放講解 md、quiz.json、knowledge-graph.json、examples/、animations/
3. 用 `scripts/gen_trace.py` 模式由**參考實作**產生 trace.json（勿手寫軌跡）
4. 在 `content/index.json` 加一筆
5. commit push → Actions 自動 build＋deploy

## metadata schema（必填欄位）

id / title / title_zh / category / difficulty / source_video / tags /
prerequisites / learning_objectives[] / sections[] / assets{animation} /
created_at / updated_at

## 模擬器原則

trace.json 由參考實作（Python/JS 已互驗輸出一致）驅動：動畫、講解表格、
模擬器、測驗共用同一軌跡 → 不會互相矛盾。

## 部署

push 到 `main` → GitHub Actions build → deploy 到 GitHub Pages。
Pages 需為 **public repo**（free plan 限制）。

## 內容工廠（AIW 端）

YouTube URL → yt-dlp 取 metadata/字幕 → 知識抽取 → 生成各檔 → Manim 渲染 →
獨立 QA（技術/數學/演算法/連結/資產檢查）→ 寫入 content/ → push。
憑證與 AIW 設定**永不進 repo**。
