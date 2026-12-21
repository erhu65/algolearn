// dijkstra.js — Dijkstra shortest path (binary min-heap)
const EDGES = [["A", "B", 4], ["A", "C", 2], ["C", "B", 1], ["B", "E", 3],
  ["C", "E", 5], ["E", "D", 4], ["B", "D", 8], ["D", "G", 5],
  ["E", "G", 10], ["E", "F", 12], ["F", "D", 11]];

class MinHeap {
  constructor() { this.a = []; }
  push(x) { this.a.push(x); let i = this.a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1;
      if (this.a[p][0] <= this.a[i][0]) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]]; i = p; } }
  pop() { const top = this.a[0], last = this.a.pop();
    if (this.a.length) { this.a[0] = last; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < this.a.length && this.a[l][0] < this.a[m][0]) m = l;
        if (r < this.a.length && this.a[r][0] < this.a[m][0]) m = r;
        if (m === i) break;
        [this.a[m], this.a[i]] = [this.a[i], this.a[m]]; i = m; } }
    return top; }
  get size() { return this.a.length; }
}

function dijkstra(nodes, edges, start) {
  const adj = {}; nodes.forEach((n) => { adj[n] = []; });
  for (const [u, v, w] of edges) { adj[u].push([v, w]); adj[v].push([u, w]); }
  const dist = {}, prev = {}, visited = new Set();
  nodes.forEach((n) => { dist[n] = Infinity; prev[n] = null; });
  dist[start] = 0;
  const pq = new MinHeap(); pq.push([0, start]);
  while (pq.size) {
    const [d, u] = pq.pop();
    if (visited.has(u)) continue;
    visited.add(u);
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) { dist[v] = d + w; prev[v] = u; pq.push([dist[v], v]); }
    }
  }
  return { dist, prev };
}

if (typeof module !== "undefined") module.exports = { dijkstra, EDGES };

const nodes = ["A", "B", "C", "D", "E", "F", "G"];
const { dist, prev } = dijkstra(nodes, EDGES, "A");
console.log("dist:", JSON.stringify(dist));
const path = ["G"];
while (path[path.length - 1] !== "A") path.push(prev[path[path.length - 1]]);
console.log("path:", path.reverse().join("->"), "cost:", dist.G);
