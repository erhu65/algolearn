#!/usr/bin/env python3
"""gen_trace_bubble.py — reference bubble sort -> trace.json v2.

Synchronized execution trace: ONE step list drives visualization, step
narration (what/why/result/remember), prediction challenges, pass summaries
and code-line highlighting (AlgoLearn Visual Guided Teaching rules).
Do NOT hand-write trace.json — regenerate with this script.
"""
import json
import os

DATA = [5, 1, 4, 2, 8, 3, 6]

# codeLine / codeLineJs -> examples/bubble_sort.py / examples/bubble_sort.js
# (keep in sync if the example files change)
PY_LINES = {"init": 3, "cmp": 9, "swap": 10, "passend": 13, "done": 15}
JS_LINES = {"init": 3, "cmp": 9, "swap": 10, "passend": 15, "done": 17}


def trace_bubble(data):
    a = list(data)
    n = len(a)
    steps, passes = [], []
    c = s = 0
    sorted_from = n  # tail from this index is finalized
    sid = 0
    last_phase = 0
    after = {}  # prediction anchors

    def add(action, action_zh, phase, narration, why, result,
            remember=None, concept=None, ai=-1, bi=-1):
        nonlocal sid, last_phase
        sid += 1
        last_phase = phase
        step = {
            "id": sid, "phase": phase, "action": action, "action_zh": action_zh,
            "narration": narration, "why": why, "result": result,
            "codeLine": PY_LINES[action], "codeLineJs": JS_LINES[action],
            "arr": list(a), "a": ai, "b": bi, "sorted_from": sorted_from,
            "comparisons": c, "swaps": s,
        }
        if remember:
            step["remember"] = remember
        if concept:
            step["concept"] = concept
        steps.append(step)
        return sid

    add("init", "初始化", 0,
        f"準備排序 {n} 個數字：{a}。計數器歸零，還沒有開始比較。",
        "排序前先知道元素數量 n，並記錄總共比較、交換多少次 — 後面分析複雜度會用到。",
        "接下来從最左邊開始，一輪一輪掃描。",
        remember="氣泡排序是 in-place 演算法：只用常數額外空間，不复制整個陣列。",
        concept="invariant")
    after["init"] = sid

    for k in range(n - 1):
        phase = k + 1
        swapped = False
        c0, s0 = c, s
        for j in range(n - 1 - k):
            c += 1
            x, y = a[j], a[j + 1]
            if x > y:
                add("cmp", "相鄰比較", phase,
                    f"第{phase}輪：比較相鄰的 A[{j}]={x} 和 A[{j + 1}]={y}。",
                    "我們希望由小到大排列 — 左邊應該站比較小（比較矮）的。",
                    f"{x} > {y}：左邊比較大，順序相反 → 需要交換。",
                    remember="「比較」只檢查順序、不移動任何東西；移動靠随後的交換。",
                    concept="adjacent-comparison", ai=j, bi=j + 1)
                a[j], a[j + 1] = a[j + 1], a[j]
                s += 1
                swapped = True
                add("swap", "交換", phase,
                    f"交換 A[{j}] 和 A[{j + 1}]：現在 …{a[j]}, {a[j + 1]}…",
                    f"把較大的 {x} 往右移一步、較小的 {y} 往左移一步。",
                    "較大的值往右靠近底端 — 但它要经过好幾輪才能完全浮到底。",
                    remember="一次交換只移動「一步」。較大的值需要很多輪才能到最右端 — 这就是「氣泡上浮」緩慢的原因。",
                    concept="swap", ai=j, bi=j + 1)
            else:
                add("cmp", "相鄰比較", phase,
                    f"第{phase}輪：比較相鄰的 A[{j}]={x} 和 A[{j + 1}]={y}。",
                    "我們希望由小到大排列 — 左邊應該站比較小（比較矮）的。",
                    f"{x} ≤ {y}：順序正確 → 不交換，看下一對。",
                    remember="相等時不交換（只在严格大於时換）→ 这保证了「穩定性」：相同值的相对顺序永不变。",
                    concept="stability", ai=j, bi=j + 1)
        sorted_from = n - 1 - k
        landed = a[sorted_from]
        if swapped:
            add("passend", "輪次總結", phase,
                f"第{phase}輪結束：本輪比較 {c - c0} 次、交換 {s - s0} 次。",
                "一輪掃過未排序區後，未排序區的最大值一定被一步一步推到最右端。",
                f"未排序區縮小为 A[0..{sorted_from - 1}]；{landed} 就位於 A[{sorted_from}]，已就緒區扩大到 index ≥ {sorted_from}。",
                remember="循环不变量：第 k 輪結束後，末端 k 個元素已就緒，且是全局前 k 大。",
                concept="invariant")
            passes.append({
                "phase": phase,
                "title": f"第 {phase} 輪：最大值沉底",
                "points": [
                    f"比較 {c - c0} 次、交換 {s - s0} 次",
                    f"未排序區最大值 {landed} 就位於 A[{sorted_from}]",
                    f"已就緒區：index ≥ {sorted_from}（共 {n - sorted_from} 個元素就位）",
                ],
            })
        else:
            add("passend", "提前結束", phase,
                f"第{phase}輪結束：本輪比較 {c - c0} 次、交換 0 次。",
                "一整輪没有任何交換 = 所有相鄰對都順序正確。",
                "相鄰全部正確 → 整個陣列已有序 → 不需要再跑下一輪！",
                remember="提前結束優化：已有序的資料只需一輪 O(n) 就能确认 sorted — 這是最好情況 O(n) 的來源。",
                concept="early-termination")
            passes.append({
                "phase": phase,
                "title": f"第 {phase} 輪：無交換 → 提前結束",
                "points": [
                    f"比較 {c - c0} 次、交換 0 次",
                    "整輪無交換 → 所有相鄰對順序正確 → 已完全有序",
                    "觸發提前結束：不再跑後面的輪次",
                ],
            })
        after[f"passend{phase}"] = sid
        if not swapped:
            break

    sorted_from = 0
    add("done", "排序完成", last_phase,
        f"排序完成：{a}。總共比較 {c} 次、交換 {s} 次。",
        "每輪把未排序區的最大值推到底端，直到全部就緒。",
        f"対照輸入 {data} → 輸出 {a}。",
        remember="最坏情况（完全逆序）比較 n(n-1)/2 次 → O(n²)；带提前結束时，已有序資料只要 O(n)。",
        concept="invariant")

    predictions = [
        {
            "after": after["init"],
            "question": "第一對會比較 A[0]=5 和 A[1]=1。你猜接下来会发生什么？",
            "options": [
                "交換它们 — 因为 5 > 1，左邊比較大",
                "不交換 — 因为 1 < 5",
                "直接把 5 移到最后面",
                "跳過这一對，比較下一對",
            ],
            "answer": 0,
            "explain": "规则是「左邊比右邊大就交換」：5 > 1 → 交換。交換后 5 往右移一步、1 往左移一步。",
            "misconception": "以为「比較」就會移動元素 — 比較只檢查順序，移動靠交換；也不能直接把元素拉到定位。",
        },
        {
            "after": after["passend1"],
            "question": "第一輪結束時，谁坐在最右端 A[6]？为什么？",
            "options": [
                "8 — 每輪把未排序區的最大值推到最右端",
                "6 — 因为它是第二大的",
                "1 — 最小值会沉到最右端",
                "还没确定 — 要全部跑完才知道",
            ],
            "answer": 0,
            "explain": "8 是全场最大：第一輪它每次遇到較小的邻居就換過去，掃到底時没有人能挡在它的右邊 → 8 就位於 A[6]。",
            "misconception": "以为每對比較後較大值就会直接到定位 — 一次交換只移動一步，要经过多輪。",
        },
        {
            "after": after["passend2"],
            "question": "这一輪只交換了 2 次（第一輪是 5 次）。为什么交換变少了？",
            "options": [
                "因为第一輪已把大元素推就位，剩下的顺序多数本来就对",
                "因为电脑变慢了",
                "因为交換次数是随机的",
                "因为这一輪比较次数变多了",
            ],
            "answer": 0,
            "explain": "每輪結束都有一部分元素就位；未排序區越来越小、越来越有序 → 需要交換的逆序對越来越少。比较次数也会从 6 降到 5。",
            "misconception": "以为交換次数跟資料无关 — 它取决于「逆序對」的数量，資料越有序交換越少。",
        },
        {
            "after": after["passend3"],
            "question": "第 4 輪如果整輪都没有交換，这代表什么？",
            "options": [
                "程序出错了",
                "阵列已经有序 — 可以提前结束",
                "要从头再跑一轮",
                "交換次数统计错了",
            ],
            "answer": 1,
            "explain": "一轮无交換 = 所有相邻對都顺序正确 = 完全有序。这就是提前结束優化的原理，也是最好情況 O(n) 的來源。",
            "misconception": "以为一定要跑完 n-1 輪才能确认有序 — 提前結束讓已有序資料只需一輪。",
        },
    ]

    return {
        "kind": "bubble",
        "algorithm": "bubble-sort",
        "version": 2,
        "input": list(data),
        "steps": steps,
        "passes": passes,
        "predictions": predictions,
    }


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "public", "content",
                       "courses", "algorithms", "bubble-sort", "trace.json")
    tr = trace_bubble(DATA)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(tr, f, ensure_ascii=False, indent=1)
    last = tr["steps"][-1]
    print("bubble trace steps:", len(tr["steps"]),
          "| passes:", len(tr["passes"]),
          "| predictions:", len(tr["predictions"]),
          "| final:", last["arr"],
          "| cmp/swaps:", last["comparisons"], last["swaps"])