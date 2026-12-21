# bfs_dfs.py — BFS (queue) & DFS (stack) on the same graph
from collections import deque

ADJ = {"A": ["B", "C"], "B": ["A", "C", "E", "D"], "C": ["A", "B", "E"],
       "E": ["B", "C", "D", "G", "F"], "D": ["E", "B", "G", "F"],
       "G": ["D", "E"], "F": ["E", "D"]}


def bfs(adj, start):
    q = deque([start])
    vis = {start}
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            if v not in vis:
                vis.add(v)
                q.append(v)
    return order


def dfs(adj, start):
    stack = [start]
    vis = {start}
    order = []
    while stack:
        u = stack.pop()
        order.append(u)
        for v in reversed(adj[u]):
            if v not in vis:
                vis.add(v)
                stack.append(v)
    return order


if __name__ == "__main__":
    b = bfs(ADJ, "A")
    d = dfs(ADJ, "A")
    print("BFS order:", "→".join(b))
    print("DFS order:", "→".join(d))
    assert set(b) == set(ADJ) and set(d) == set(ADJ)
    print("verified: both visit all", len(ADJ), "nodes")
