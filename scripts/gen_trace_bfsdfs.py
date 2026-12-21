#!/usr/bin/env python3
"""gen_trace_bfsdfs.py — reference BFS/DFS -> trace.json (trace v2; phase 1=BFS queue, phase 2=DFS stack)."""
import json, os
from collections import deque

NODES = {"A": (38, 241), "C": (153, 353), "B": (224, 205), "E": (358, 146),
         "D": (467, 288), "F": (403, 39), "G": (614, 230)}
ADJ = {"A": ["B", "C"], "B": ["A", "C", "E", "D"], "C": ["A", "B", "E"],
       "E": ["B", "C", "D", "G", "F"], "D": ["E", "B", "G", "F"],
       "G": ["D", "E"], "F": ["E", "D"]}
START = "A"

steps = []

def add(phase, action, action_zh, node, frontier, visited,
        narration, why, result, remember=None, concept=None):
    steps.append({"id": len(steps) + 1, "phase": phase, "action": action,
                  "action_zh": action_zh, "narration": narration, "why": why,
                  "result": result, "remember": remember, "concept": concept,
                  "node": node, "frontier": list(frontier),
                  "visited": list(visited)})

# ---- phase 1: BFS (queue, FIFO) ----
q = deque([START])
vis = [START]
add(1, "init", "入列", None, q, vis,
    "起點 A 入 queue",
    "queue 是 BFS 的 frontier：先入先出，保證一圈圈層次擴散",
    "queue = [A]", "BFS 用 queue 管理 frontier", "queue")
while q:
    u = q.popleft()
    new = [v for v in ADJ[u] if v not in vis]
    vis += new
    q.extend(new)
    add(1, "pop", "pops 展開", u, q, vis,
        f"pops {u}" + (f"，鄰居 {'、'.join(new)} 依序入列" if new else "，鄰居皆已拜訪"),
        "queue 頭部是最早入列者＝離起點最近的未展開節點",
        f"發現順序 += {u}" + (f"；queue = {'、'.join(q)}" if q else "；queue 空"),
        "BFS 發現順序＝層次順序（距離 0,1,2,…）", "queue")
add(1, "done", "完成", None, q, vis,
    "queue 空：BFS 結束", "所有可達節點都已展開",
    f"發現順序：{'→'.join(vis)}",
    "BFS 保證無權最短路徑：第一次到達即最短", "queue")

# ---- phase 2: DFS (stack, LIFO) ----
stack = [START]
vis2 = [START]
add(2, "init", "入棧", None, stack, vis2,
    "換 DFS：起點 A 入 stack",
    "stack 是 DFS 的 frontier：後入先出，一條路走到底",
    "stack = [A]", "DFS 用 stack（或遞迴）管理 frontier", "stack")
while stack:
    u = stack.pop()
    new = [v for v in reversed(ADJ[u]) if v not in vis2]
    vis2 += new
    stack.extend(new)
    add(2, "pop", "pops 展開", u, stack, vis2,
        f"pops {u}" + (f"，反推 {'、'.join(reversed(new))} 入棧" if new else "，撞牆：無未拜訪鄰居，回溯"),
        "stack 頂部是最新發現的分岔＝優先展開",
        f"發現順序 += {u}" + (f"；stack（底→頂）= {'、'.join(stack)}" if stack else "；stack 空"),
        "DFS 發現順序＝分岔深度順序，不保證最短路", "stack")
add(2, "done", "完成", None, stack, vis2,
    "stack 空：DFS 結束", "所有可達節點都已拜訪",
    f"發現順序：{'→'.join(vis2)}",
    "同一張圖、只有 frontier 結構不同，順序就完全不同", "stack")

trace = {
    "kind": "graph-traversal",
    "algorithm": "bfs-vs-dfs",
    "version": 2,
    "graph": {
        "nodes": [{"id": k, "x": v[0], "y": v[1]} for k, v in NODES.items()],
        "edges": [{"u": a, "v": b, "w": 1} for a in ADJ for b in ADJ[a] if a < b],
    },
    "start": START,
    "steps": steps,
    "passes": [
        {"phase": 1, "title": "BFS 層次擴散",
         "points": ["queue FIFO → 距離 k 的節點先於 k+1 展開",
                    "發現順序即層次順序",
                    "第一次到達目標＝無權最短路徑"]},
        {"phase": 2, "title": "DFS 一路到底",
         "points": ["stack LIFO → 最新分岔優先展開",
                    "撞牆回溯、徹底探索",
                    "適合连通分量／拓撲／枚舉所有路徑"]},
    ],
    "predictions": [
        {"after": 2,
         "question": "BFS pops A 之後，queue（頭→尾）內容是？",
         "options": ["B、C", "C、B", "A、B、C", "空"],
         "answer": 0,
         "explain": "A 的鄰居依 Adj 順序 B、C 入列；queue 頭→尾＝[B,C]。",
         "misconception": "把 queue 當 stack 用"},
        {"after": 11,
         "question": "DFS pops A 之後，stack（底→頂）內容是？",
         "options": ["C、B", "B、C", "A", "B"],
         "answer": 0,
         "explain": "反推入棧：先壓 C 再壓 B，頂部 B 下一個被 pops。",
         "misconception": "忘記反推導致順序顛倒"},
    ],
}
out = os.path.join(os.path.dirname(__file__), "..", "public", "content",
                   "courses", "algorithms", "bfs-vs-dfs", "trace.json")
json.dump(trace, open(out, "w"), ensure_ascii=False, indent=1)
b1 = [s["node"] for s in steps if s["phase"] == 1 and s["action"] == "pop"]
b2 = [s["node"] for s in steps if s["phase"] == 2 and s["action"] == "pop"]
print("bfs order:", "→".join(b1))
print("dfs order:", "→".join(b2))
print("steps:", len(steps), "| predictions:", len(trace["predictions"]))
