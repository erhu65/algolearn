# 觀念講解

## 問題定義

給定圖 $G=(V,E)$ 與起點 $s$，拜訪所有可達節點。狀態：`visited` 集合、待處理結構（queue 或 stack）。

## 核心概念

1. **BFS（廣度優先）**：用 **queue（FIFO）**。起點入隊；每輪出隊一個節點拜訪、把它未拜訪的鄰居入隊。效果像水波：先掃完距離 1 層、再距離 2 層……
2. **DFS（深度優先）**：用 **stack（LIFO）**（或递归呼叫堆疊）。一路往深走，死路就回溯（pop 回上一个节点继续）。
3. **拜訪順序的差異來源**：queue 讓「最先到達的節點」先被處理（按距離分層）；stack 讓「最後-push 的節點」先被處理（往深鑽）。
4. **visited 檢查時機**：push 時標記（避免同一節點多次入列）或 pop 時檢查（避免重複拜訪）——兩種都正確，但 push 時標記的 queue/stack 較短。本課實作用 push 時標記。

## 數學／直覺原理

- **BFS 最短路徑**：无權圖中，節點 $v$ 第一次被拜訪时，queue 中带給它的距離恰為最短路徑邊數（層級 induction：距離 $k$ 的節點必在距離 $k+1$ 之前入隊）。
- **DFS 徹底探索**：stack 最終會清空所有可達節點（每个节点被 push 且 mark 後必被 pop 拜訪）→ 连通分量全拜訪；递归版本对应 backtracking 的「做選擇→rollback」。

## 重要術語

| 術語 | 意義 |
|---|---|
| FIFO / LIFO | queue 先进先出 / stack 后进先出 |
| frontier | 已发现但未处理的节点（queue/stack 内容） |
| backtrack | DFS 死路时回退继续探索 |
| visited set | 避免重复拜访的结构 |
| 連通分量 | 从起点可达的全部节点 |

## 常见 mistakes 预览

- 忘记 visited 检查 → 无限循环（有环图）或指数级重复
- 以为 DFS 也能保证最短路徑（它不保证；要最短路用 BFS 或 Dijkstra）
- 递归 DFS 在深图爆 stack（改迭代式或加大 recursion limit）
- BFS 把邻居 push 顺序反了不影响正确性、但影响拜访顺序的 reproducibility
