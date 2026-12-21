# 演算法逐步解析

本課使用與 Dijkstra 課相同的 7 節點圖：
A–B、A–C、B–E、C–B、C–E、E–D、B–D、D–G、E–G、E–F、F–D。
相鄰表（push 順序即邻接顺序）：A:[B,C]、B:[E,D]、C:[B,E]、D:[G]、E:[D,G,F]、F:[D]、G:[]。起點 A，push 時標記 visited。

## BFS（queue，FIFO）

| 步骤 | 动作 | queue 内容 | 拜訪順序累積 |
|---|---|---|---|
| 0 | A 入隊、標記 | [A] | — |
| 1 | 出隊拜訪 A；push B,C | [B,C] | A |
| 2 | 出隊拜訪 B；push E,D | [C,E,D] | A,B |
| 3 | 出隊拜訪 C；push E | [E,D] | A,B,C |
| 4 | 出隊拜訪 E；push G,F（D 已標記） | [D,G,F] | A,B,C,E |
| 5 | 出隊拜訪 D；（G 已標記） | [G,F] | A,B,C,E,D |
| 6 | 出隊拜訪 G | [F] | …,G |
| 7 | 出隊拜訪 F | [] | A,B,C,E,D,G,F |

**BFS 拜訪順序：A, B, C, E, D, G, F**。
距離表：A=0、B=1、C=1、E=2、D=2、G=3、F=3 → 無權最短路徑 A→G 為 3 條邊（A-C-E-D-G 或 A-B-E-D-G）。

## DFS（stack，LIFO）

| 步骤 | 动作 | stack 内容 | 拜訪順序累積 |
|---|---|---|---|
| 0 | A 入堆、標記 | [A] | — |
| 1 | pop 拜訪 A；push B,C | [B,C] | A |
| 2 | pop C 拜訪；push E | [B,E] | A,C |
| 3 | pop E 拜訪；push D,G,F | [B,D,G,F] | A,C,E |
| 4 | pop F 拜訪（無新邻居） | [B,D,G] | A,C,E,F |
| 5 | pop D 拜訪（G 已標記） | [B,G] | A,C,E,F,D |
| 6 | pop G 拜訪 | [B] | A,C,E,F,D,G |
| 7 | pop B 拜訪 | [] | A,C,E,F,D,G,B |

**DFS 拜訪順序：A, C, E, F, D, G, B**。

## 對照观察

- 同一張圖、同一個起點，只换 queue/stack，拜訪順序完全不同
- BFS 的拜訪順序＝按距離分層（水波）；DFS 的拜訪順序＝一路钻深（A→C→E→F 死路才回头）
- 两者都拜訪全部 7 節點（連通圖）→ 都「徹底」，但 BFS 额外带距離資訊

## 對照互動模擬器

模擬器可切換 BFS／DFS 軌跡：green＝已拜訪、cyan＝frontier（queue/stack 頂部高亮）、右欄顯示 queue/stack 实时内容。trace 由参考实作产生，與上表一致。
