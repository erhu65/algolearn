# 學習總結

## 主要概念

- 每輪確定 frontier 中 **d 最小**的節點；非負權保证確定後不再变（永不後悔）
- **鬆弛**：用边 (u,v) 改善邻居的估计 `d(v) ← min(d(v), d(u)+w)`，同时更新 prev
- prev 表记录来向，最后回溯出完整路径

## 重要規則

- 需要**非負边權**（这是正确性的前提，不是建议）
- dist 是「目前最佳估计」，確定（visited）后才是「最終答案」
- frontier 用优先队列（min-heap）维护，每輪取最小

## 常见错误

- 用于负权图（確定后可能被更短路徑追上 → 错误；改用 Bellman–Ford）
- 以为「看起来顺」的路径就短（A→B→D→G=17 vs 真正的 15）
- 忘记处理不可达節點（dist 保持 ∞，不能当成 0）
- 用一般佇列代替优先佇列（退化成 SPFA/Bellman-Ford 行为）

## 实际应用

- 导航软体（Google Maps 类）、网路路由（OSPF）、游戏 AI 寻路
- 有坐标的地图 → **A***（Dijkstra＋几何 heuristic）更快

## 局限

- 不处理负权边（→ Bellman–Ford / SPFA）
- 单源最短路；全点对要 Floyd–Warshall 或重复跑 Dijkstra
- 复杂度 O((V+E) log V)：稠密圖优势下降

## 相关概念

- BFS（无权图最短路 = 边权全 1 的 Dijkstra 退化）
- Bellman–Ford（可处理负权、可偵测负環）、A*、Floyd–Warshall
- 贪心算法的正确性证明模式、优先队列（min-heap）

## 下一课建议

- **Bellman–Ford**：对照「负权边为什么会破坏 Dijkstra」
- 或 **A***：体会 heuristic 怎么在导航场景加速搜索