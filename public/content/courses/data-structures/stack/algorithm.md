# 演算法解析

## 正式定義

Stack 是受限的線性結構：插入（push）與移除（pop）都只發生在**同一端**（top）。底端稱 **bottom**、頂端稱 **top**。

## 偽碼

```
Stack:            items = []          # 空堆疊
push(x):          items.append(x)     # 加到頂端
pop():            if empty: error     # 空堆疊 → underflow
                  return items.pop()  # 取走頂端
peek():           return items[-1]    # 只看頂端
```

## 手跑範例：push A、push B、push C、peek、pop

| 步驟 | 操作 | 堆疊（底→頂） | top | 說明 |
|---|---|---|---|---|
| 0 | — | （空） | — | 初始狀態 |
| 1 | push A | [A] | A | A 放到頂端 |
| 2 | push B | [A, B] | B | B 疊在 A 上面 |
| 3 | push C | [A, B, C] | C | C 在最上面 |
| 4 | peek | [A, B, C] | C | 看到 C，**不拿走** |
| 5 | pop | [A, B] | B | 拿走 C（後進先出） |
| 6 | pop | [A] | A | 再拿走 B |
| 7 | pop | （空） | — | 拿走 A |
| 8 | pop | （空） | — | **underflow！** 空堆疊不能 pop |

## 觀察重點

- pop 拿走的順序（C→B→A）正好是 push 順序（A→B→C）的**相反** → LIFO
- 每一步只動 top 一個位置，其他元素完全不動 → 這是 O(1) 的根源
- 空堆疊 pop 是 stack 唯一的「錯誤狀態」，実作必須處理（raise／throw）

## 什麼時候用 Stack

- 需要撤銷／回溯：Ctrl＋Z、DFS、回溯法
- 需要「最後做的先處理」：函數呼叫堆疊（call stack）、瀏覽器上一頁
- 表達式求值／括號匹配（編譯器 syntax 解析）
