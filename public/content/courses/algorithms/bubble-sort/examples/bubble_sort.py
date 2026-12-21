# bubble_sort.py — Bubble sort with early-exit optimization
def bubble_sort(a):
    n = len(a)
    cmps = swaps = 0
    for k in range(n - 1):
        swapped = False
        for j in range(n - 1 - k):
            cmps += 1
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swaps += 1
                swapped = True
        if not swapped:
            break
    return a, cmps, swaps


if __name__ == "__main__":
    data = [5, 1, 4, 2, 8, 3, 6]
    res, c, s = bubble_sort(list(data))
    print("input: ", data)
    print("sorted:", res, "| comparisons:", c, "| swaps:", s)
    assert res == sorted(data)
