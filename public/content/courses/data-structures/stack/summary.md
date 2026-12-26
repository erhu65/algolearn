# 學習總結

## 主要概念

- **Stack＝LIFO**：最後放進去的最先拿出來；push／pop／peek 只碰 top。
- **underflow**：空堆疊再 pop 是唯一的錯誤狀態，実作必須處理。
- **O(1) 的根源**：自我限制只能在頂端操作 → 不搬動其他元素。

## 重要規則

1. push 加到 top；pop 移除 top 並回傳它；peek 只看 top。
2. pop 順序＝push 順序的相反。
3. search 任意元素仍是 O(n)——stack 快在操作，不快在尋找。

## 常見錯誤

- 把 stack 當 queue（FIFO 是 queue 的規則）
- 忘記 underflow 檢查
- 用 peek 後又 pop 同一次「看」算兩次操作（peek 不算移除）

## 實際應用

Ctrl＋Z 撤銷、函數呼叫堆疊（call stack）、瀏覽器上一頁、DFS、回溯法、括號匹配、表達式求值。

## 侷限

隨機存取 O(n)；容量需擴容；遞歸過深爆 stack。

## 相關概念

Array（底層實作）、Linked List（另一種實作）、Queue（FIFO 對照）、Recursion（call stack 視角）。

## 下一課建議

- **Queue（佇列）**：把「頂端限制」換成「兩端分開」→ FIFO；對照本課理解 LIFO vs FIFO
- **Linked List**：看 stack 不用數組怎麼實作
