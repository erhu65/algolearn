#!/usr/bin/env python3
"""gen_trace_bubble.py — reference bubble sort -> trace.json (array steps)."""
import json, os

DATA = [5, 1, 4, 2, 8, 3, 6]

def trace_bubble(data):
    a = list(data)
    n = len(a)
    steps = []
    c = s = 0
    sorted_from = n  # index from which tail is finalized
    for k in range(n - 1):
        swapped = False
        for j in range(n - 1 - k):
            c += 1
            steps.append({"t": "cmp", "pass": k + 1, "a": j, "b": j + 1,
                          "arr": list(a), "sorted_from": sorted_from,
                          "c": c, "s": s,
                          "desc": f"第{k+1}轮：比较 A[{j}]={a[j]} 与 A[{j+1}]={a[j+1]}"})
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                s += 1
                swapped = True
                steps.append({"t": "swap", "pass": k + 1, "a": j, "b": j + 1,
                              "arr": list(a), "sorted_from": sorted_from,
                              "c": c, "s": s,
                              "desc": f"第{k+1}轮：交换 → A[{j}]={a[j]}, A[{j+1}]={a[j+1]}"})
        sorted_from = n - 1 - k
        steps.append({"t": "passend", "pass": k + 1, "a": -1, "b": -1,
                      "arr": list(a), "sorted_from": sorted_from, "c": c, "s": s,
                      "desc": f"第{k+1}轮结束：末端 {n - sorted_from} 个元素就位"})
        if not swapped:
            break
    sorted_from = 0
    steps.append({"t": "done", "pass": -1, "a": -1, "b": -1, "arr": list(a),
                  "sorted_from": 0, "c": c, "s": s,
                  "desc": f"排序完成：比较 {c} 次、交换 {s} 次"})
    return {"kind": "bubble", "input": list(data), "steps": steps}

out = os.path.join(os.path.dirname(__file__), "..", "public", "content",
                   "courses", "algorithms", "bubble-sort", "trace.json")
tr = trace_bubble(DATA)
json.dump(tr, open(out, "w"), ensure_ascii=False, indent=1)
print("bubble trace steps:", len(tr["steps"]), "| final:", tr["steps"][-1]["arr"],
      "| cmp/swaps:", tr["steps"][-1]["c"], tr["steps"][-1]["s"])
