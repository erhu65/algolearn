# 學習總結

## 主要概念

- **Stack＝LIFO**：最后放进去的最先拿出来；push／pop／peek 只碰 top。
- **underflow**：空堆疊再 pop 是唯一的错误状态，実作必须处理。
- **O(1) 的根源**：自我限制只能在顶端操作 → 不搬动其他元素。

## 重要规则

1. push 加到 top；pop 移除 top 并回传它；peek 只看 top。
2. pop 顺序＝push 顺序的相反。
3. search 任意元素仍是 O(n)——stack 快在操作，不快在寻找。

## 常见错误

- 把 stack 当 queue（FIFO 是 queue 的规则）
- 忘记 underflow 检查
- 用 peek 后又 pop 同一次「看」算两次操作（peek 不算移除）

## 实际应用

Ctrl＋Z 撤销、函数呼叫堆疊（call stack）、浏览器上一页、DFS、回溯法、括号匹配、表达式求值。

## 局限

随机存取 O(n)；容量需扩容；递归过深爆 stack。

## 相关概念

Array（底层实作）、Linked List（另一种实作）、Queue（FIFO 对照）、Recursion（call stack 视角）。

## 下一课建议

- **Queue（佇列）**：把「顶端限制」换成「两端分开」→ FIFO；对照本课理解 LIFO vs FIFO
- **Linked List**：看 stack 不用数组怎么实作
