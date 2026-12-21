"""stack.py — Stack (LIFO) implemented with a list."""


class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        if not self.items:
            raise IndexError("pop from empty stack")
        return self.items.pop()

    def peek(self):
        return self.items[-1]


s = Stack()
for x in "ABC":
    s.push(x)
print("peek:", s.peek())
print("pop:", s.pop())
print("items:", s.items)
try:
    s.pop()
    s.pop()
    s.pop()
except IndexError as e:
    print("underflow:", e)
