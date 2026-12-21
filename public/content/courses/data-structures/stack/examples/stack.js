// stack.js — Stack (LIFO) with an array
class Stack {
  constructor() { this.items = []; }
  push(x) { this.items.push(x); }
  pop() {
    if (!this.items.length) throw new Error("underflow");
    return this.items.pop();
  }
  peek() { return this.items[this.items.length - 1]; }
}

const s = new Stack();
for (const x of "ABC") s.push(x);
console.log("peek:", s.peek());
console.log("pop:", s.pop());
console.log("items:", s.items);
try {
  s.pop();
  s.pop();
  s.pop();
} catch (e) {
  console.log("underflow:", e.message);
}
