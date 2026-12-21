#!/usr/bin/env python3
"""gen_trace.py — reference Dijkstra -> trace.json v2 (synchronized trace).

Round order matches examples/dijkstra.py execution order:
select (heap pop, min dist) -> confirm (visited.add, distance is final)
-> relax each improving neighbor. One step list drives visualization,
narration, predictions, pass summaries and code highlighting.
Do NOT hand-write trace.json — regenerate with this script.
"""
import json
import os

NODES = {"A": (38, 241), "C": (153, 353), "B": (224, 205), "E": (358, 146),
         "D": (467, 288), "F": (403, 39), "G": (614, 230)}
EDGES = [("A", "B", 4), ("A", "C", 2), ("C", "B", 1), ("B", "E", 3),
         ("C", "E", 5), ("E", "D", 4), ("B", "D", 8), ("D", "G", 5),
         ("E", "G", 10), ("E", "F", 12), ("F", "D", 11)]
INF = float("inf")

# codeLine / codeLineJs -> examples/dijkstra.py / examples/dijkstra.js
PY_LINES = {"init": 17, "select": 21, "confirm": 24, "relax": 27, "path": 38}
JS_LINES = {"init": 28, "select": 31, "confirm": 33, "relax": 35, "path": 47}

adj = {n: [] for n in NODES}
for u, v, w in EDGES:
    adj[u].append((v, w))
    adj[v].append((u, w))

dist = {n: INF for n in NODES}
prev = {n: None for n in NODES}
dist["A"] = 0
visited = []
steps = []
passes = []
markers = {}
sid = 0


def fmt(d):
    return "∞" if d == INF else str(d)


def snap(action, action_zh, phase, narration, why, result,
         remember=None, concept=None, node=None, relax=None):
    global sid
    sid += 1
    step = {
        "id": sid, "phase": phase, "action": action, "action_zh": action_zh,
        "narration": narration, "why": why, "result": result,
        "codeLine": PY_LINES[action], "codeLineJs": JS_LINES[action],
        "node": node,
        "dist": {k: (None if v == INF else v) for k, v in dist.items()},
        "visited": list(visited),
        "frontier": [n for n in NODES if n not in visited and dist[n] < INF],
        "prev": {k: prev[k] for k in prev},
    }
    if remember:
        step["remember"] = remember
    if concept:
        step["concept"] = concept
    if relax:
        step["relax"] = relax
    steps.append(step)
    return sid


def main():
    global sid
    snap("init", "初始化", 0,
         "初始化：d(A)=0（自己到自己不用花成本），其他節點 d=∞（还完全不知道）。frontier={A}。",
         "我们要找 A 到所有節點的最短路徑 — 先给每个節點一个「目前最佳估计」d 和「来向」prev。",
         "第一輪从 frontier 裡 d 最小的節點開始：目前只有 A，所以先處理 A。",
         remember="∞ 的意思是「目前还没找到任何路」，不是「永远到不了」。",
         concept="frontier")
    markers["init"] = sid

    phase = 0
    while len(visited) < len(NODES):
        phase += 1
        cand = [(dist[n], n) for n in NODES if n not in visited and dist[n] < INF]
        if not cand:
            break  # unreachable nodes remain
        _, u = min(cand)
        snap("select", "選取最小", phase,
             f"從 frontier 选出目前估计最小的節點 {u}（d={dist[u]}）。",
             "每輪处理「目前最可信」的節點 — 它的估计最不可能被推翻。",
             f"接下来把 {u} 标记为確定。",
             remember="這是貪心選擇：每輪都挑 frontier 中 d 最小的。实作用优先队列（min-heap）维护 frontier。",
             concept="greedy", node=u)
        visited.append(u)
        snap("confirm", "確定", phase,
             f"確定 {u}：d({u})={dist[u]} 已是最終值，之後不再更新。",
             "所有边权都是非负数 → 任何绕远路的花费只会更多，不可能比 "
             f"{dist[u]} 更短到达 {u}。",
             f"现在用 {u} 来鬆弛它的邻居：试试「先到 {u} 再去邻居」会不会更便宜。",
             remember="「確定後不再更新」是 Dijkstra 正确性的核心 — 也是它不能处理负权边的原因。",
             concept="finalized", node=u)
        if phase == 3:
            markers["confirm3"] = sid
        relaxed = []
        for v, w in sorted(adj[u]):
            if v in visited:
                continue
            old = dist[v]
            fresh = dist[u] + w
            if fresh < old:
                prev[v] = u
                dist[v] = fresh
                relaxed.append((v, w, old, fresh))
                snap("relax", "鬆弛", phase,
                     f"鬆弛 {u}→{v}：走「…{u}→{v}」= {dist[u]}+{w} = {fresh}，"
                     f"比目前的 d({v})={fmt(old)} 更短 → 更新。",
                     f"绕经 {u} 更便宜 → 把 {v} 的最佳估计改成 {fresh}，并记住来向 prev({v})={u}。",
                     f"d({v}) 变成 {fresh}；{v} 还在 frontier 裡等待被確定。",
                     remember="鬆弛 = 用一条边改善邻居的估计。prev 记录来向，最后用它回溯出完整路径。",
                     concept="relaxation", node=v,
                     relax={"from": u, "to": v,
                            "old": -1 if old == INF else old, "fresh": fresh})
                if phase == 2 and v == "B":
                    markers["relaxB"] = sid
                if phase == 5 and v == "G":
                    markers["relaxG"] = sid
        pts = [f"確定 {u}（d={dist[u]}）"]
        for v, w, old, fresh in relaxed:
            pts.append(f"鬆弛 {u}→{v}：d({v}) {fmt(old)} ⇒ {fresh}（prev={u}）")
        if not relaxed:
            pts.append(f"{u} 的邻居都已確定 → 没有可鬆弛的边")
        pts.append("已確定：" + "、".join(visited))
        passes.append({"phase": phase, "title": f"第 {phase} 輪：確定 {u}",
                       "points": pts})

    path = ["G"]
    while path[-1] != "A":
        path.append(prev[path[-1]])
    path.reverse()
    snap("path", "回溯路徑", phase + 1,
         "沿 prev 回溯：" + " ← ".join(path[::-1]) +
         "，反転得到最短路徑 " + "→".join(path) + f"，总成本 {int(dist['G'])}。",
         "dist 表只给了「长度」；prev 记录了「最后一步从谁而来」，连起来就是完整路径。",
         "対照 algorithm.md 的逐輪表格：每一輪的確定与鬆弛动作都一致。",
         remember="直觉路线 A→B→D→G 成本 4+8+5=17 > 15 — Dijkstra 不会被「看起来顺」的路線骗。",
         concept="predecessor")

    predictions = [
        {
            "after": markers["init"],
            "question": "第一輪会確定哪个節點？",
            "options": [
                "A — frontier 只有它，d=0 最小",
                "B — 因为 A→B 的边权 4 看起来像「近路」",
                "C — 因为 C 在图上看比較近",
                "随机挑一个",
            ],
            "answer": 0,
            "explain": "frontier 裡只有 A（d=0 最小）→ 第一輪確定 A，然后从 A 鬆弛出 B=4、C=2。",
            "misconception": "「图上看起来近」不等于 d 小 — 比较的是累计距离，不是边数或几何距离。",
        },
        {
            "after": markers["relaxB"],
            "question": "d(B) 从 4 变成 3。这对后续执行有什么影响？",
            "options": [
                "B 会成为 frontier 最小 → 下一輪更早被處理和確定",
                "B 的 dist 会变大",
                "没有影响 — B 还是按原顺序",
                "需要重跑整个算法",
            ],
            "answer": 0,
            "explain": "d(B)=3 < d(E)=7 → 下一輪先確定 B，再从 B 鬆弛：B→E = 3+3 = 6 < 7 → d(E) 又降到 6。dist 的每一次改善都会改变后续的选取顺序。",
            "misconception": "以为 dist 表只是「显示用」— 它直接决定每輪选谁。",
        },
        {
            "after": markers["confirm3"],
            "question": "下一輪会確定 d=6 的 E。確定 E 之后，d(D) 会变成多少？",
            "options": [
                "11 — 经由 B（3+8）",
                "10 — 经由 E（6+4）",
                "12 — 经由 C",
                "不变，还是 11",
            ],
            "answer": 1,
            "explain": "E 確定时会鬆弛 E→D：6+4=10 < 11 → d(D)=10、prev(D)=E。绕经 E 比走 B→D 的贵边（8）便宜。",
            "misconception": "直觉路线 A→B→D（4+8=12）比 A→C→B→E→D（2+1+3+4=10）贵 — 贪心陷阱。",
        },
        {
            "after": markers["relaxG"],
            "question": "现在 frontier 有 F(18) 和 G(15)。下一輪确定谁？这对 A→G 意味着什么？",
            "options": [
                "G — d=15 最小；確定后最短路徑长度 15 底定",
                "F — 因为它比较早被发现",
                "两个同时確定",
                "都不确定 — 算法已经结束了",
            ],
            "answer": 0,
            "explain": "frontier 最小者先確定。G 確定后 d(G)=15 不再变 → 沿 prev 回溯得 A→C→B→E→D→G。演算法之后继续跑 F 只是为了求其他節點的 dist。",
            "misconception": "以为要求出所有節點才知道 A→G 的答案 — 目标 G 一確定，答案就底定了。",
        },
    ]

    trace = {
        "kind": "dijkstra",
        "algorithm": "dijkstra",
        "version": 2,
        "graph": {"nodes": [{"id": k, "x": v[0], "y": v[1]} for k, v in NODES.items()],
                  "edges": [{"u": u, "v": v, "w": w} for u, v, w in EDGES]},
        "start": "A", "goal": "G", "path": path,
        "steps": steps,
        "passes": passes,
        "predictions": predictions,
    }
    out = os.path.join(os.path.dirname(__file__), "..", "public", "content",
                       "courses", "algorithms", "dijkstra", "trace.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(trace, f, ensure_ascii=False, indent=1)
    cost = sum(w for a, b in zip(path, path[1:])
               for u, v, w in EDGES if {u, v} == {a, b})
    print("dijkstra trace steps:", len(steps), "| passes:", len(passes),
          "| predictions:", len(predictions),
          "| path:", "→".join(path), "| cost:", cost)


if __name__ == "__main__":
    main()