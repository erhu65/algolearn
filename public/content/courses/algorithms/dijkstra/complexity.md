# 複雜度分析

## 時間複雜度

標準實作（二元 min-heap 優先佇列）：

$$O\big((V+E)\log V\big)$$

**推導**：每個節點恰好入堆／出堆一次（$V$ 次 extract-min，各 $O(\log V)$）；每條邊至多觸發一次 decrease-key（$E$ 次，各 $O(\log V)$）→ 合計 $O((V+E)\log V)$。

## 空間複雜度

$O(V)$：dist 表、prev 表、visited 集合、優先佇列。

## 最佳／平均／最差_case

| case | 時間 | 說明 |
|---|---|---|
| 最佳 | $\Theta((V+E)\log V)$ | heap 操作次數與圖規模綁定，與輸入順序無關 |
| 平均 | 同級 | 堆常數較小 |
| 最差 | 同級 | 稠密圖時退化觀察見下 |

與 Floyd–Warshall $O(V^3)$（全點對）相比：Dijkstra 只跑單一源點，稀疏圖上明顯較優。

## 與替代方案比較

| 演算法 | 時間 | 負權邊 | 用途 |
|---|---|---|---|
| BFS | $O(V+E)$ | — | 無權圖最短路 |
| **Dijkstra (heap)** | $O((V+E)\log V)$ | ✗ | 非負權單源最短路 |
| Bellman–Ford | $O(VE)$ | ✓ | 有負權邊、可偵測負環 |
| A* | 取決於 heuristic | ✗ | 有幾何資訊時更快（導航） |
| Floyd–Warshall | $O(V^3)$ | ✓（無負環） | 全點對 |

## 何時換工具

- 邊權有負值 → Bellman–Ford / SPFA
- 需要全點對 → Floyd–Warshall 或重複 Dijkstra
- 地圖類、有座標 → A*（Dijkstra＋幾何 heuristic）
- 超大型稀疏圖 → Fibonacci heap  theoretical $O(E+V\log V)$（實作複雜，常不用）
