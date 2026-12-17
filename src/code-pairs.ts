// Code review tasks. Each request has a correct answer and an answer with one
// bug. `line` is the line of the bug, counted from 1.
export interface CodePair {
  prompt: string;
  good: string;
  bad: string;
  line: number;
  why: string;
}

export const codePairs: CodePair[] = [
  {
    prompt:
      "Write a Python function that returns the largest number in a list.",
    good: `def largest(nums):
    best = nums[0]
    for n in nums[1:]:
        if n > best:
            best = n
    return best`,
    bad: `def largest(nums):
    best = 0
    for n in nums:
        if n > best:
            best = n
    return best`,
    line: 2,
    why: "Starting at 0 gives the wrong answer when every number is negative.",
  },
  {
    prompt: "Write a JavaScript function that sums an array of numbers.",
    good: `function sum(values) {
  let total = 0;
  for (let i = 0; i < values.length; i++) {
    total += values[i];
  }
  return total;
}`,
    bad: `function sum(values) {
  let total = 0;
  for (let i = 0; i <= values.length; i++) {
    total += values[i];
  }
  return total;
}`,
    line: 3,
    why: "The loop reads one past the end, so the total becomes NaN.",
  },
  {
    prompt:
      "Write a Python function that adds an item to a list and returns the list. The list is optional.",
    good: `def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items`,
    bad: `def add_item(item, items=[]):
    items.append(item)
    return items`,
    line: 1,
    why: "The default list is made once and shared by every call.",
  },
  {
    prompt:
      "Write a Python function that checks if a word is a palindrome, ignoring case.",
    good: `def is_palindrome(word):
    word = word.lower()
    return word == word[::-1]`,
    bad: `def is_palindrome(word):
    word.lower()
    return word == word[::-1]`,
    line: 2,
    why: "lower() returns a new string. The result is thrown away.",
  },
  {
    prompt:
      "Write a JavaScript function that returns the average of an array, or 0 for an empty array.",
    good: `function average(values) {
  if (values.length === 0) return 0;
  const total = values.reduce((a, b) => a + b, 0);
  return total / values.length;
}`,
    bad: `function average(values) {
  const total = values.reduce((a, b) => a + b);
  if (values.length === 0) return 0;
  return total / values.length;
}`,
    line: 2,
    why: "reduce with no start value throws on an empty array before the check runs.",
  },
  {
    prompt:
      "Write a binary search in Python that returns the index of target, or -1.",
    good: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    bad: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    line: 3,
    why: "With lo < hi the last remaining item is never checked.",
  },
  {
    prompt:
      "Write a JavaScript function that sorts numbers from smallest to largest.",
    good: `function sortNumbers(list) {
  return [...list].sort((a, b) => a - b);
}`,
    bad: `function sortNumbers(list) {
  return [...list].sort();
}`,
    line: 2,
    why: "sort() with no compare sorts as text, so 10 comes before 9.",
  },
  {
    prompt:
      "Write a Python function that counts how often each word appears in a sentence.",
    good: `def count_words(text):
    counts = {}
    for word in text.split():
        counts[word] = counts.get(word, 0) + 1
    return counts`,
    bad: `def count_words(text):
    counts = {}
    for word in text.split():
        counts[word] = 1
    return counts`,
    line: 4,
    why: "Every count is set to 1 again in place of going up.",
  },
  {
    prompt:
      "Write a JavaScript function that waits for all user fetches and returns the users.",
    good: `async function loadUsers(ids) {
  const users = await Promise.all(
    ids.map((id) => fetchUser(id)),
  );
  return users;
}`,
    bad: `async function loadUsers(ids) {
  const users = ids.map(async (id) => {
    await fetchUser(id);
  });
  return users;
}`,
    line: 3,
    why: "It returns an array of promises, and each one gives undefined.",
  },
  {
    prompt: "Write a Python function that returns the factorial of n.",
    good: `def factorial(n):
    result = 1
    for k in range(2, n + 1):
        result *= k
    return result`,
    bad: `def factorial(n):
    result = 1
    for k in range(2, n):
        result *= k
    return result`,
    line: 3,
    why: "range stops before n, so the last factor is missing.",
  },
  {
    prompt:
      "Write a JavaScript function that removes duplicate values from an array.",
    good: `function unique(list) {
  return list.filter((v, i) => list.indexOf(v) === i);
}`,
    bad: `function unique(list) {
  return list.filter((v, i) => list.indexOf(v) !== i);
}`,
    line: 2,
    why: "It keeps only the repeats and drops the first copy of each value.",
  },
  {
    prompt:
      "Write a Python function that removes the even numbers from a list, in place.",
    good: `def drop_evens(nums):
    nums[:] = [n for n in nums if n % 2 != 0]
    return nums`,
    bad: `def drop_evens(nums):
    for n in nums:
        if n % 2 == 0:
            nums.remove(n)
    return nums`,
    line: 2,
    why: "Removing items while looping skips the item after each removal.",
  },
  {
    prompt: "Write a JavaScript function that checks if an object has no keys.",
    good: `function isEmpty(obj) {
  return Object.keys(obj).length === 0;
}`,
    bad: `function isEmpty(obj) {
  return obj === {};
}`,
    line: 2,
    why: "Two objects are never equal by ===, so it is always false.",
  },
  {
    prompt: "Write a Python function that reads a file and returns its lines.",
    good: `def read_lines(path):
    with open(path) as f:
        return f.read().splitlines()`,
    bad: `def read_lines(path):
    with open(path) as f:
        lines = f.read().splitlines()
    return f.readlines()`,
    line: 4,
    why: "The file is closed after the with block, so reading it fails.",
  },
  {
    prompt:
      "Write a JavaScript function that adds a click counter to each button.",
    good: `function wire(buttons) {
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].onclick = () => console.log("Button", i);
  }
}`,
    bad: `function wire(buttons) {
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].onclick = () => console.log("Button", i);
  }
}`,
    line: 2,
    why: "var shares one i, so every button prints the last value.",
  },
  {
    prompt:
      "Write a Python function that returns the n-th Fibonacci number, with fib(0) = 0.",
    good: `def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
    bad: `def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a = b
        b = a + b
    return a`,
    line: 4,
    why: "a changes before b uses it, so b only doubles.",
  },
  {
    prompt:
      "Write a JavaScript function that parses a whole number from a form field.",
    good: `function readAge(text) {
  const age = parseInt(text, 10);
  return Number.isNaN(age) ? null : age;
}`,
    bad: `function readAge(text) {
  const age = parseInt(text, 10);
  return age === NaN ? null : age;
}`,
    line: 3,
    why: "NaN is never equal to anything, so the check never works.",
  },
  {
    prompt: "Write a Python function that makes a 3 by 3 grid of zeros.",
    good: `def grid():
    return [[0] * 3 for _ in range(3)]`,
    bad: `def grid():
    return [[0] * 3] * 3`,
    line: 2,
    why: "All three rows are the same list, so one change shows in every row.",
  },
  {
    prompt:
      "Write a JavaScript function that copies a settings object so the copy can change.",
    good: `function copySettings(settings) {
  return structuredClone(settings);
}`,
    bad: `function copySettings(settings) {
  return { ...settings };
}`,
    line: 2,
    why: "A spread copy shares the nested objects with the original.",
  },
  {
    prompt: "Write a Python function that returns the last k items of a list.",
    good: `def last(items, k):
    if k <= 0:
        return []
    return items[-k:]`,
    bad: `def last(items, k):
    return items[-k:]`,
    line: 2,
    why: "When k is 0, items[-0:] returns the whole list.",
  },
  {
    prompt:
      "Write a JavaScript function that returns true if a string contains a word.",
    good: `function mentions(text, word) {
  return text.indexOf(word) !== -1;
}`,
    bad: `function mentions(text, word) {
  return text.indexOf(word) > 0;
}`,
    line: 2,
    why: "A word at the very start has index 0 and is missed.",
  },
  {
    prompt: "Write a Python function that checks if a number is prime.",
    good: `def is_prime(n):
    if n < 2:
        return False
    k = 2
    while k * k <= n:
        if n % k == 0:
            return False
        k += 1
    return True`,
    bad: `def is_prime(n):
    if n < 2:
        return False
    k = 2
    while k * k < n:
        if n % k == 0:
            return False
        k += 1
    return True`,
    line: 5,
    why: "Squares of primes such as 9 and 25 are called prime.",
  },
  {
    prompt:
      "Write a JavaScript function that returns the dates of the next 7 days.",
    good: `function nextWeek(start) {
  const days = [];
  for (let i = 1; i <= 7; i++) {
    const day = new Date(start);
    day.setDate(day.getDate() + i);
    days.push(day);
  }
  return days;
}`,
    bad: `function nextWeek(start) {
  const days = [];
  const day = new Date(start);
  for (let i = 1; i <= 7; i++) {
    day.setDate(day.getDate() + 1);
    days.push(day);
  }
  return days;
}`,
    line: 3,
    why: "Every item is the same Date object, so all seven show the last day.",
  },
  {
    prompt:
      "Write a Python function that splits a bill evenly and returns each share in cents.",
    good: `def share(total_cents, people):
    base, extra = divmod(total_cents, people)
    return [base + (1 if i < extra else 0)
            for i in range(people)]`,
    bad: `def share(total_cents, people):
    each = total_cents // people
    return [each for _ in range(people)]`,
    line: 2,
    why: "The leftover cents are lost, so the shares do not add up to the bill.",
  },
];
