// bfs_dfs.js — BFS (queue) & DFS (stack) on the same graph
const ADJ = { A: ["B", "C"], B: ["A", "C", "E", "D"], C: ["A", "B", "E"],
  E: ["B", "C", "D", "G", "F"], D: ["E", "B", "G", "F"],
  G: ["D", "E"], F: ["E", "D"] };

function bfs(adj, start) {
  const q = [start];
  const vis = new Set([start]);
  const order = [];
  while (q.length) {
    const u = q.shift();
    order.push(u);
    for (const v of adj[u]) if (!vis.has(v)) { vis.add(v); q.push(v); }
  }
  return order;
}

function dfs(adj, start) {
  const st = [start];
  const vis = new Set([start]);
  const order = [];
  while (st.length) {
    const u = st.pop();
    order.push(u);
    for (const v of [...adj[u]].reverse()) if (!vis.has(v)) { vis.add(v); st.push(v); }
  }
  return order;
}

if (typeof module !== "undefined") module.exports = { bfs, dfs, ADJ };

const b = bfs(ADJ, "A");
const d = dfs(ADJ, "A");
console.log("BFS order:", b.join("→"));
console.log("DFS order:", d.join("→"));
console.log("verified:", b.length === Object.keys(ADJ).length && d.length === Object.keys(ADJ).length);
