#!/usr/bin/env python3
"""gen_trace_stack.py — reference stack ops -> trace.json (v2)."""
import json, os

steps = []

def add(action, action_zh, node, frontier, narration, why, result,
        remember=None, concept=None, cl=None, clj=None):
    steps.append({"id": len(steps) + 1, "phase": 1, "action": action,
                  "action_zh": action_zh, "narration": narration, "why": why,
                  "result": result, "remember": remember, "concept": concept,
                  "node": node, "frontier": list(frontier),
                  "codeLine": cl, "codeLineJs": clj})

add("init", "初始", None, [],
    "建立空堆疊：items = []", "stack 初始為空，還没有 top",
    "stack = []", "stack 初始為空", "init", 6, 3)
st = []
for k, x in enumerate("ABC"):
    st.append(x)
    add("push", "push", x, st,
        f"push {x}：把 {x} 放到頂端", "新元素只能加在頂端（LIFO 的唯一入口）",
        f"stack = {st}，top = {x}",
        "push 不搬动其他元素 → O(1)", "push", 9, 4)
add("peek", "peek", "C", st,
    "peek：看頂端 C，不拿走", "peek 是唯读操作，不改变堆疊狀態",
    "top = C；stack 不变", "peek 不算移除", "peek", 17, 9)
for x in "CBA":
    st.pop()
    add("pop", "pop", x, st,
        f"pop：取走頂端 {x}", "LIFO：後進先出，最後放的最先拿",
        f"stack = {st or []}，top = {st[-1] if st else '—'}；pop 回传 {x}",
        "pop 顺序＝push 顺序的相反", "pop", 14, 7)
add("underflow", "underflow", None, [],
    "空堆疊再 pop → underflow！", "没有 top 可以取走",
    "raises IndexError（py）／ throws Error（js）",
    "pop 前必须检查空堆疊", "underflow", 13, 6)

trace = {
    "kind": "stack",
    "algorithm": "stack",
    "version": 2,
    "start": None,
    "steps": steps,
    "passes": [
        {"phase": 1, "title": "堆疊操作巡礼",
         "points": ["push 顺序 A→B→C；pop 顺序恰好相反 C→B→A",
                    "peek 只看顶、不改变堆疊",
                    "空堆疊 pop → underflow，実作必须检查"]},
    ],
    "predictions": [
        {"after": 3,
         "question": "push A、push B 之后，堆疊顶端是？",
         "options": ["A", "B", "C", "空"],
         "answer": 1,
         "explain": "push 把新元素放頂端，所以 B 在頂。",
         "misconception": "以为最早进去的元素在頂"},
        {"after": 6,
         "question": "pop 拿走 C 一次之后，堆疊顶端是？",
         "options": ["A", "B", "C", "空"],
         "answer": 1,
         "explain": "pop 后堆疊为 [A, B]，頂端是 B。",
         "misconception": "以为 pop 会拿掉底部元素"},
    ],
}
out = os.path.join(os.path.dirname(__file__), "..", "public", "content",
                   "courses", "data-structures", "stack", "trace.json")
json.dump(trace, open(out, "w"), ensure_ascii=False, indent=1)
print("steps:", len(steps), "| predictions:", len(trace["predictions"]))
