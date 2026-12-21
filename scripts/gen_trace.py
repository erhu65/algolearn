#!/usr/bin/env python3
"""gen_trace.py — reference Dijkstra -> trace.json (shared simulation trace)."""
import json, heapq, os

NODES = {"A": (38, 241), "C": (153, 353), "B": (224, 205), "E": (358, 146),
         "D": (467, 288), "F": (403, 39), "G": (614, 230)}
EDGES = [("A", "B", 4), ("A", "C", 2), ("C", "B", 1), ("B", "E", 3),
         ("C", "E", 5), ("E", "D", 4), ("B", "D", 8), ("D", "G", 5),
         ("E", "G", 10), ("E", "F", 12), ("F", "D", 11)]
INF = float("inf")

adj = {n: [] for n in NODES}
for u, v, w in EDGES:
    adj[u].append((v, w))
    adj[v].append((u, w))

dist = {n: INF for n in NODES}
prev = {n: None for n in NODES}
dist["A"] = 0
visited, steps = [], []
frontier = ["A"]

def snap(op, desc, relax=None):
    steps.append({"op": op, "desc": desc, "relax": relax,
                  "dist": {k: (None if v == INF else v) for k, v in dist.items()},
                  "visited": list(visited), "frontier": list(frontier),
                  "prev": {k: prev[k] for k in prev}})

snap("init", "初始化：d(A)=0，其餘 ∞；frontier={A}")
while len(visited) < len(NODES):
    cand = [(dist[n], n) for n in NODES if n not in visited and dist[n] < INF]
    if not cand:
        break
    _, u = min(cand)
    frontier = [n for n in NODES if n not in visited and dist[n] < INF]
    snap("select", f"選取 frontier 最小者 {u}（d={dist[u]}）")
    improved = False
    for v, w in sorted(adj[u]):
        if v in visited:
            continue
        old = None if dist[v] == INF else dist[v]
        fresh = dist[u] + w
        if fresh < dist[v]:
            prev[v] = u
            dist[v] = fresh
            improved = True
            snap("relax", f"鬆弛 {u}→{v}：d({v}) {old if old is not None else '∞'} ⇒ {fresh}",
                 {"from": u, "to": v, "old": old if old is not None else -1,
                  "fresh": fresh})
    visited.append(u)
    snap("confirm", f"{u} 確定（d={dist[u]}），不再更新")

# backtrack
path = ["G"]
while path[-1] != "A":
    path.append(prev[path[-1]])
path.reverse()
snap("path", "回溯前驅還原最短路徑：" + "→".join(path))

trace = {
    "graph": {"nodes": [{"id": k, "x": v[0], "y": v[1]} for k, v in NODES.items()],
              "edges": [{"u": u, "v": v, "w": w} for u, v, w in EDGES]},
    "start": "A", "goal": "G", "path": path, "steps": steps,
}
out = os.path.join(os.path.dirname(__file__), "..", "content", "courses",
                   "algorithms", "dijkstra", "trace.json")
json.dump(trace, open(out, "w"), ensure_ascii=False, indent=1)
print("trace steps:", len(steps), "| path:", "→".join(path),
      "| cost:", sum(w for a, b in zip(path, path[1:])
                    for u, v, w in EDGES if {u, v} == {a, b}))
