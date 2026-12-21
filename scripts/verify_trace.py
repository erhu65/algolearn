#!/usr/bin/env python3
"""verify_trace.py — automated consistency checks for AlgoLearn trace.json v2.

Usage:
    python3 scripts/verify_trace.py public/content/courses/algorithms/bubble-sort

Exit 0 = all checks pass. The visual representation must never contradict the
actual algorithm, so we recompute results independently and validate every
state transition, narration field, code line and example program.
"""
import json
import os
import subprocess
import sys


def chk(errors, cond, msg):
    if not cond:
        errors.append(msg)


def check_bubble(tr, errors):
    steps, inp = tr["steps"], tr["input"]
    last = steps[-1]
    chk(errors, last["action"] == "done", "bubble: last step is not 'done'")
    chk(errors, last["arr"] == sorted(inp),
        f"bubble: final arr {last['arr']} != sorted {sorted(inp)}")
    prev_c = prev_s = 0
    for i, st in enumerate(steps):
        chk(errors, st.get("comparisons", 0) >= prev_c,
            f"bubble step {st['id']}: comparisons decreased")
        chk(errors, st.get("swaps", 0) >= prev_s,
            f"bubble step {st['id']}: swaps decreased")
        prev_c = st.get("comparisons", prev_c)
        prev_s = st.get("swaps", prev_s)
        if st["action"] == "cmp":
            j = st["a"]
            chk(errors, st["b"] == j + 1, f"bubble step {st['id']}: cmp not adjacent")
            chk(errors, st["b"] < st["sorted_from"],
                f"bubble step {st['id']}: comparing inside sorted region")
            inv = st["arr"][j] > st["arr"][j + 1]
            nxt = steps[i + 1]["action"] if i + 1 < len(steps) else None
            chk(errors, inv == (nxt == "swap"),
                f"bubble step {st['id']}: inversion={inv} but next={nxt}")
        elif st["action"] == "swap":
            j = st["a"]
            arr_prev = steps[i - 1]["arr"]
            expect = list(arr_prev)
            expect[j], expect[j + 1] = expect[j + 1], expect[j]
            chk(errors, st["arr"] == expect,
                f"bubble step {st['id']}: swap transition invalid")
            chk(errors, arr_prev[j] > arr_prev[j + 1],
                f"bubble step {st['id']}: swapped without inversion (stability!)")
        elif st["action"] == "passend":
            sf = st["sorted_from"]
            tail, head = st["arr"][sf:], st["arr"][:sf]
            chk(errors, tail == sorted(tail),
                f"bubble step {st['id']}: sorted tail not sorted")
            chk(errors, not head or min(tail) >= max(head),
                f"bubble step {st['id']}: tail invariant violated")


def check_dijkstra(tr, errors):
    steps = tr["steps"]
    nodes = [n["id"] for n in tr["graph"]["nodes"]]
    wmap = {}
    adj = {n: [] for n in nodes}
    for e in tr["graph"]["edges"]:
        wmap[frozenset((e["u"], e["v"]))] = e["w"]
        adj[e["u"]].append((e["v"], e["w"]))
        adj[e["v"]].append((e["u"], e["w"]))
    # independent O(V^2) Dijkstra recompute
    INF = float("inf")
    dist = {n: INF for n in nodes}
    dist[tr["start"]] = 0
    finalized = set()
    for _ in nodes:
        cands = [n for n in nodes if n not in finalized and dist[n] < INF]
        if not cands:
            break
        u = min(cands, key=lambda n: dist[n])
        finalized.add(u)
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    last = steps[-1]
    chk(errors, last["action"] == "path", "dijkstra: last step is not 'path'")
    for n in nodes:
        want = None if dist[n] == INF else dist[n]
        chk(errors, last["dist"].get(n) == want,
            f"dijkstra: final dist[{n}]={last['dist'].get(n)} expected {want}")
    # replay transitions
    cur_dist = {n: INF for n in nodes}
    cur_prev = {n: None for n in nodes}
    cur_dist[tr["start"]] = 0
    visited, last_select = [], None
    for st in steps:
        a = st["action"]
        if a == "select":
            u = st["node"]
            last_select = u
            cands = [n for n in nodes if n not in visited and cur_dist[n] < INF]
            chk(errors, bool(cands) and u == min(cands, key=lambda n: cur_dist[n]),
                f"step {st['id']}: select {u} is not frontier-min")
        elif a == "confirm":
            u = st["node"]
            chk(errors, u == last_select and u not in visited,
                f"step {st['id']}: confirm mismatch (select={last_select})")
            visited.append(u)
        elif a == "relax":
            r = st["relax"]
            u, v = r["from"], r["to"]
            chk(errors, frozenset((u, v)) in wmap,
                f"step {st['id']}: relax edge {u}-{v} does not exist")
            w = wmap[frozenset((u, v))]
            old = None if r["old"] < 0 else r["old"]
            chk(errors, old == (None if cur_dist[v] == INF else cur_dist[v]),
                f"step {st['id']}: relax old mismatch")
            chk(errors, r["fresh"] == cur_dist[u] + w,
                f"step {st['id']}: relax fresh != dist[{u}]+w")
            chk(errors, cur_dist[v] == INF or r["fresh"] < cur_dist[v],
                f"step {st['id']}: relax is not an improvement")
            cur_dist[v] = r["fresh"]
            cur_prev[v] = u
            chk(errors, st["prev"].get(v) == u,
                f"step {st['id']}: prev[{v}] not updated to {u}")
        for n in nodes:
            want = None if cur_dist[n] == INF else cur_dist[n]
            chk(errors, st["dist"].get(n) == want,
                f"step {st['id']}: dist[{n}] snapshot mismatch")
            if errors and errors[-1].startswith(f"step {st['id']}: dist"):
                break
    chk(errors, len(visited) == len(nodes),
        "dijkstra: not all nodes finalized (unreachable?)")
    # path validity
    path = tr["path"]
    for x, y in zip(path, path[1:]):
        chk(errors, frozenset((x, y)) in wmap, f"path: no edge {x}-{y}")
        chk(errors, last["prev"].get(y) == x, f"path: prev[{y}] != {x}")
    cost = sum(wmap[frozenset((x, y))] for x, y in zip(path, path[1:]))
    chk(errors, cost == dist[tr["goal"]],
        f"path cost {cost} != dist[goal] {dist[tr['goal']]}")


def check_stack(tr, errors):
    st = []
    for s in tr["steps"]:
        a, n = s.get("action"), s.get("node")
        if a == "init":
            chk(errors, st == [], f"step {s['id']}: init with non-empty stack")
        elif a == "push":
            chk(errors, n is not None, f"step {s['id']}: push without node")
            st.append(n)
        elif a == "pop":
            chk(errors, bool(st) and st[-1] == n,
                f"step {s['id']}: pop {n} but top is {st[-1] if st else None}")
            if st:
                st.pop()
        elif a == "peek":
            chk(errors, bool(st), f"step {s['id']}: peek on empty stack")
        elif a == "underflow":
            chk(errors, st == [], f"step {s['id']}: underflow with non-empty stack")
        chk(errors, s.get("frontier") == list(st),
            f"step {s['id']}: frontier != simulated stack {st}")


def check_graph_traversal(tr, errors):
    node_ids = {n["id"] for n in tr["graph"]["nodes"]}
    for s in tr["steps"]:
        vis = s.get("visited") or []
        chk(errors, set(vis) <= node_ids, f"step {s['id']}: visited outside graph")
        chk(errors, set(s.get("frontier") or []) <= set(vis),
            f"step {s['id']}: frontier not subset of visited")
        if s.get("action") == "done":
            chk(errors, not (s.get("frontier") or []),
                f"step {s['id']}: done with non-empty frontier")


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    mod = sys.argv[1].rstrip("/")
    meta = json.load(open(os.path.join(mod, "metadata.json"), encoding="utf-8"))
    tr = json.load(open(os.path.join(mod, "trace.json"), encoding="utf-8"))
    errors = []

    # ---- schema ----
    chk(errors, tr.get("version") == 2, "version != 2")
    chk(errors, tr.get("algorithm") == meta["id"],
        f"algorithm {tr.get('algorithm')} != module id {meta['id']}")
    steps = tr.get("steps", [])
    chk(errors, len(steps) > 0, "no steps")
    prev_phase = -1
    for i, st in enumerate(steps):
        chk(errors, st.get("id") == i + 1,
            f"step {i}: id not sequential ({st.get('id')})")
        chk(errors, st.get("phase", -1) >= prev_phase,
            f"step {st.get('id')}: phase decreased")
        prev_phase = st.get("phase", -1)
        for f in ("action", "action_zh", "narration", "why", "result"):
            chk(errors, bool(st.get(f)), f"step {st.get('id')}: missing {f}")
    # code lines within example files
    py_f = os.path.join(mod, "examples", meta.get("assets", {}).get("example_py", ""))
    js_f = os.path.join(mod, "examples", meta.get("assets", {}).get("example_js", ""))
    n_py = len(open(py_f, encoding="utf-8").read().splitlines()) if os.path.exists(py_f) else 0
    n_js = len(open(js_f, encoding="utf-8").read().splitlines()) if os.path.exists(js_f) else 0
    for st in steps:
        if "codeLine" in st:
            chk(errors, 1 <= st["codeLine"] <= n_py,
                f"step {st['id']}: codeLine {st['codeLine']} out of range (py={n_py})")
        if "codeLineJs" in st:
            chk(errors, 1 <= st["codeLineJs"] <= n_js,
                f"step {st['id']}: codeLineJs {st['codeLineJs']} out of range (js={n_js})")
    # predictions
    ids = {st["id"] for st in steps}
    for p in tr.get("predictions", []):
        chk(errors, p["after"] in ids, f"prediction after={p['after']} not a step id")
        chk(errors, len(p.get("options", [])) >= 2, "prediction needs >=2 options")
        chk(errors, 0 <= p.get("answer", -1) < len(p.get("options", [])),
            "prediction answer out of range")
        chk(errors, bool(p.get("explain")), "prediction missing explain")
    # passes
    phases = {st["phase"] for st in steps}
    for ps in tr.get("passes", []):
        chk(errors, ps["phase"] in phases, f"pass phase {ps['phase']} not in steps")
        chk(errors, len(ps.get("points", [])) > 0, f"pass {ps['phase']} missing points")

    # ---- kind-specific semantics ----
    if tr.get("kind") == "bubble":
        check_bubble(tr, errors)
    elif tr.get("kind") == "dijkstra":
        check_dijkstra(tr, errors)
    elif tr.get("kind") == "stack":
        check_stack(tr, errors)
    elif tr.get("kind") == "graph-traversal":
        check_graph_traversal(tr, errors)
    else:
        errors.append(f"unknown kind {tr.get('kind')}")

    # ---- examples must run ----
    if os.path.exists(py_f):
        r = subprocess.run([sys.executable, py_f],
                           capture_output=True, text=True, timeout=60)
        chk(errors, r.returncode == 0, f"example py failed: {r.stderr[-300:]}")
    if os.path.exists(js_f):
        try:
            r = subprocess.run(["node", js_f], capture_output=True, text=True, timeout=60)
            chk(errors, r.returncode == 0, f"example js failed: {r.stderr[-300:]}")
        except FileNotFoundError:
            print("warn: node not found, skipping js example run")

    if errors:
        print(f"FAIL ({len(errors)} problems) in {mod}:")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print(f"PASS: {os.path.basename(mod)} — {len(steps)} steps, "
          f"{len(tr.get('passes', []))} passes, "
          f"{len(tr.get('predictions', []))} predictions; examples OK")


if __name__ == "__main__":
    main()