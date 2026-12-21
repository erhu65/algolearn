// bubble_sort.js — Bubble sort with early-exit optimization
function bubbleSort(a) {
  const n = a.length;
  let cmps = 0, swaps = 0;
  for (let k = 0; k < n - 1; k++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - k; j++) {
      cmps++;
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return { arr: a, cmps, swaps };
}

if (typeof module !== "undefined") module.exports = { bubbleSort };

const data = [5, 1, 4, 2, 8, 3, 6];
const { arr, cmps, swaps } = bubbleSort([...data]);
console.log("input: ", JSON.stringify(data));
console.log("sorted:", JSON.stringify(arr), "| comparisons:", cmps, "| swaps:", swaps);
const ok = JSON.stringify(arr) === JSON.stringify([...data].sort((x, y) => x - y));
console.log("verified:", ok);
