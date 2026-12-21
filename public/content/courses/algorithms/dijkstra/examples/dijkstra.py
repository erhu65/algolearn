# dijkstra.py — Dijkstra shortest path (binary-heap priority queue)
import heapq

INF = float("inf")
EDGES = [("A", "B", 4), ("A", "C", 2), ("C", "B", 1), ("B", "E", 3),
         ("C", "E", 5), ("E", "D", 4), ("B", "D", 8), ("D", "G", 5),
         ("E", "G", 10), ("E", "F", 12), ("F", "D", 11)]


def dijkstra(nodes, edges, start):
    adj = {n: [] for n in nodes}
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = {n: INF for n in nodes}
    prev = {n: None for n in nodes}
    dist[start] = 0
    pq = [(0, start)]
    visited = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in visited:
            continue
        visited.add(u)
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                prev[v] = u
                heapq.heappush(pq, (dist[v], v))
    return dist, prev


if __name__ == "__main__":
    nodes = ["A", "B", "C", "D", "E", "F", "G"]
    dist, prev = dijkstra(nodes, EDGES, "A")
    print("dist:", {k: (v if v < INF else "inf") for k, v in dist.items()})
    path = ["G"]
    while path[-1] != "A":
        path.append(prev[path[-1]])
    print("path:", "->".join(reversed(path)), "cost:", dist["G"])
