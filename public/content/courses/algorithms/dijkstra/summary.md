# 學習總結

## 主要概念

- 每輪確定 frontier 中 **d 最小**的節點；非負權保證確定後不再變（永不後悔）
- **鬆弛**：用邊 (u,v) 改善鄰居的估計 `d(v) ← min(d(v), d(u)+w)`，同時更新 prev
- prev 表記錄來向，最後回溯出完整路徑

## 重要規則

- 需要**非負邊權**（這是正確性的前提，不是建議）
- dist 是「目前最佳估計」，確定（visited）後纔是「最終答案」
- frontier 用優先隊列（min-heap）維護，每輪取最小

## 常見錯誤

- 用於負權圖（確定後可能被更短路徑追上 → 錯誤；改用 Bellman–Ford）
- 以爲「看起來順」的路徑就短（A→B→D→G=17 vs 真正的 15）
- 忘記處理不可達節點（dist 保持 ∞，不能當成 0）
- 用一般佇列代替優先佇列（退化成 SPFA/Bellman-Ford 行爲）

## 實際應用

- 導航軟體（Google Maps 類）、網路路由（OSPF）、遊戲 AI 尋路
- 有座標的地圖 → **A***（Dijkstra＋幾何 heuristic）更快

## 侷限

- 不處理負權邊（→ Bellman–Ford / SPFA）
- 單源最短路；全點對要 Floyd–Warshall 或重複跑 Dijkstra
- 複雜度 O((V+E) log V)：稠密圖優勢下降

## 相關概念

- BFS（無權圖最短路 = 邊權全 1 的 Dijkstra 退化）
- Bellman–Ford（可處理負權、可偵測負環）、A*、Floyd–Warshall
- 貪心算法的正確性證明模式、優先隊列（min-heap）

## 下一課建議

- **Bellman–Ford**：對照「負權邊爲什麼會破壞 Dijkstra」
- 或 **A***：體會 heuristic 怎麼在導航場景加速搜索