# BFS vs DFS：總覽

## 簡介

**圖 traversal（遍歷）**是沿著 edges 拜訪所有可達節點、不重複不遺漏。同一張地圖可以「像水波一圈圈擴散」（BFS, Breadth-First Search），也可以「一條路走到底、撞牆回溯」（DFS, Depth-First Search）。兩者的差異全部來自一個資料結構：**queue（FIFO）或 stack（LIFO）**。

## 它解決什麼問題

- 從起點出發，拜訪所有可達節點（連通性、迷宮、社交網絡爬蟲）
- BFS：无權圖的最短路徑（邊數最少）
- DFS：徹底探索、拓撲排序、環偵測、迷宮求解、回溯（backtracking）

## 為什麼重要

- 兩者是幾乎所有圖演算法的骨架：Dijkstra 的 frontier 觀念、A* 的探測順序、Web crawler、compiler 的符號執行、AI 的 game tree search 都建立在 traversal 上
- 「queue 還是 stack」這一個選擇，決定了你得到最短路徑、還是完整探索——這是演算法設計裡最經典的取捨例子

## 先備知識

- 圖的基本詞彙：節點、邊、相鄰、起點
- queue（FIFO）與 stack（LIFO）的操作
- 陣列／集合的基本使用

## 學習檢查表

- [ ] 能解释為什麼 BFS 用 queue、DFS 用 stack
- [ ] 能手跑本課 7 節點圖上 BFS 與 DFS 的拜訪順序
- [ ] 能说出 BFS 最短路徑保證的前提（无權或等權）
- [ ] 能列出 DFS 的三個典型應用
- [ ] 能写出迭代式 DFS（不靠递归）
