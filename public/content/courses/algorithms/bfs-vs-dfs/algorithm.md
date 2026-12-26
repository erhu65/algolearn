# 演算法逐步解析

本課使用與 Dijkstra 課相同的 7 節點圖（**忽略權重**，只看相鄰關係）：
A 鄰 {B,C}；B 鄰 {A,C,E,D}；C 鄰 {A,B,E}；E 鄰 {B,C,D,G,F}；D 鄰 {E,B,G,F}；G 鄰 {D,E}；F 鄰 {E,D}。起點 A。

## BFS（queue，FIFO）

| 步驟 | 動作 | queue 內容（頭→尾） | visited |
|---|---|---|---|
| 0 | 起點入列 | [A] | A |
| 1 |  pops A，展開 B,C | [B,C] | A,B,C |
| 2 | pops B，展開 E,D | [C,E,D] | +E,D |
| 3 | pops C，鄰居皆已 visited | [E,D] | — |
| 4 | pops E，展開 G,F | [D,G,F] | +G,F |
| 5 | pops D，無新節點 | [G,F] | — |
| 6 | pops G | [F] | — |
| 7 | pops F | [] | 全部 |

**拜訪順序：A → B → C → E → D → G → F**（層次順序：距離 0,1,1,2,2,2,2）。

## DFS（stack，LIFO、入棧即標記）

| 步驟 | 動作 | stack（底→頂） | visited |
|---|---|---|---|
| 0 | A 入棧 | [A] | A |
| 1 | pops A，反推 C,B | [C,B] | A,B,C |
| 2 | pops B，反推 D,E | [C,D,E] | +D,E |
| 3 | pops E，反推 F,G | [C,D,F,G] | +F,G |
| 4 | pops G，無新 | [C,D,F] | — |
| 5 | pops F | [C,D] | — |
| 6 | pops D | [C] | — |
| 7 | pops C | [] | 全部 |

**拜訪順序：A → B → E → G → F → D → C**（一條路到底再回溯）。

## 對照觀察

- 同一張圖、同一個起點，**只有 frontier 結構不同**，拜訪順序就完全不同
- BFS 的順序是「離起點多遠」；DFS 的順序是「最近發現的分岔」
- 下方模擬器可切換 BFS／DFS 兩種模式，右欄即時顯示 queue／stack 內容

## 什麼時候用哪個

| 需求 | 選擇 |
|---|---|
| 無權最短路徑 | BFS |
| 連通分量／拓撲排序／枚舉所有路徑 | DFS |
| 迷宮求解（要最短路） | BFS |
| 迷宮求解（要所有解／隨機走） | DFS |
| 社交擴散模擬（一圈圈擴） | BFS |
