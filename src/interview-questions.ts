import type { Field } from "./coop.ts";

export interface Question {
  text: string;
  // Shown in fixed-width type, for code and tables.
  figure?: string;
  options: string[];
  answer: string;
}

const whole = (low: number, high: number) =>
  low + Math.floor(Math.random() * (high - low + 1));
const pick = <V>(list: V[]) => list[whole(0, list.length - 1)];
export function shuffled<V>(list: V[]) {
  const deck = [...list];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = whole(0, i);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The right number between three near misses.
function numeric(
  text: string,
  figure: string | undefined,
  answer: number,
  near: number[],
  show: (n: number) => string = String,
): Question {
  const wrong = new Set(
    near.filter((n) => n !== answer && Number.isFinite(n)).map(show),
  );
  wrong.delete(show(answer));
  for (let step = 1; wrong.size < 3; step++) {
    wrong.add(show(answer + step));
    if (answer - step >= 0) wrong.add(show(answer - step));
  }
  const options = [show(answer), ...shuffled([...wrong]).slice(0, 3)];
  return { text, figure, options: shuffled(options), answer: show(answer) };
}

const prints = "What does this code print?";
const code: (() => Question)[] = [
  () => {
    const a = whole(1, 4),
      b = a + whole(3, 4);
    let sum = 0;
    for (let i = a; i < b; i++) sum += i;
    return numeric(
      prints,
      `let sum = 0;\nfor (let i = ${a}; i < ${b}; i++) {\n  sum += i;\n}\nconsole.log(sum);`,
      sum,
      [sum + b, sum - a, sum + 1],
    );
  },
  () => {
    const list = Array.from({ length: 5 }, () => whole(1, 9)),
      limit = whole(3, 6),
      kept = list.filter((n) => n > limit).length;
    return numeric(
      prints,
      `const list = [${list.join(", ")}];\nconst kept = list.filter((n) => n > ${limit});\nconsole.log(kept.length);`,
      kept,
      [list.filter((n) => n >= limit).length, 5 - kept, kept + 1],
    );
  },
  () => {
    const list = [whole(1, 9), whole(1, 9), whole(1, 9)],
      extra = whole(1, 2);
    return numeric(
      prints,
      `const a = [${list.join(", ")}];\nconst b = a;\n${"b.push(0);\n".repeat(extra)}console.log(a.length);`,
      3 + extra,
      [3, 4 + extra, 2],
    );
  },
  () => {
    const start = pick([20, 37, 48, 65, 100]);
    let n = start,
      steps = 0;
    while (n > 1) {
      n = Math.floor(n / 2);
      steps++;
    }
    return numeric(
      prints,
      `let n = ${start}, steps = 0;\nwhile (n > 1) {\n  n = Math.floor(n / 2);\n  steps++;\n}\nconsole.log(steps);`,
      steps,
      [steps + 1, steps - 1, start / 2],
    );
  },
  () => {
    const n = whole(4, 6);
    const f = (k: number): number => (k < 2 ? k : f(k - 1) + f(k - 2));
    return numeric(
      prints,
      `const f = (n) =>\n  n < 2 ? n : f(n - 1) + f(n - 2);\nconsole.log(f(${n}));`,
      f(n),
      [f(n + 1), f(n - 1), n],
    );
  },
  () => {
    const a = whole(11, 29),
      b = whole(3, 7);
    return numeric(
      prints,
      `const a = ${a}, b = ${b};\nconsole.log((a % b) * b);`,
      (a % b) * b,
      [a - (a % b), a % b, a],
    );
  },
  () => {
    const word = pick(["goose", "waterloo", "laurel", "porter", "davis"]),
      at = whole(1, word.length - 4);
    const right = word.slice(at, at + 3),
      wrong = [
        word.slice(at - 1, at + 2),
        word.slice(at, at + 2),
        word.slice(at, at + 4),
      ];
    return {
      text: prints,
      figure: `const word = "${word}";\nconsole.log(word.slice(${at}, ${at + 3}));`,
      options: shuffled([right, ...wrong]),
      answer: right,
    };
  },
];

const money = (n: number) => "$" + n.toLocaleString("en-CA");
const finance: (() => Question)[] = [
  () => {
    const items = shuffled(["Desks", "Chairs", "Laptops", "Lamps", "Mugs"]),
      wrong = whole(0, 3);
    const rows = items.slice(0, 4).map((name, i) => {
      const count = whole(3, 12),
        price = whole(4, 30) * 5;
      const off = i === wrong ? pick([-20, -10, 10, 20]) : 0;
      return `${name.padEnd(9)}${String(count).padStart(3)} x ${money(price).padStart(4)} = ${money(count * price + off)}`;
    });
    return {
      text: "Which line of this invoice is wrong?",
      figure: rows.join("\n"),
      options: items.slice(0, 4),
      answer: items[wrong],
    };
  },
  () => {
    const before = whole(4, 20) * 100,
      change = pick([10, 20, 25, 50]),
      after = before * (1 + change / 100);
    return numeric(
      `Sales went from ${money(before)} to ${money(after)}. How much did they grow?`,
      undefined,
      change,
      [change + 5, change - 5, change * 2],
      (n) => n + "%",
    );
  },
  () => {
    const price = whole(6, 12),
      cost = price - whole(2, 4),
      units = whole(5, 20) * 10;
    const fixed = units * (price - cost);
    return numeric(
      `Rent is ${money(fixed)}. Each mug costs ${money(cost)} and sells for ${money(price)}. How many must you sell to break even?`,
      undefined,
      units,
      [Math.round(fixed / price), units + 10, units * 2],
    );
  },
  () => {
    const values = Array.from({ length: 5 }, () => whole(2, 30)),
      order = [...values].sort((a, b) => a - b);
    return numeric("What is the median?", values.join("   "), order[2], [
      values[2],
      order[1],
      order[3],
    ]);
  },
];

const hardware: (() => Question)[] = [
  () => {
    const [a, b] = pick([
      [3, 6],
      [4, 12],
      [6, 12],
      [10, 15],
      [20, 30],
      [8, 24],
    ]);
    const total = (a * b) / (a + b);
    return numeric(
      `Resistors of ${a} Ω and ${b} Ω are in parallel. What is the total?`,
      undefined,
      total,
      [a + b, (a + b) / 2, b - a],
      (n) => n + " Ω",
    );
  },
  () => {
    const current = whole(2, 6),
      resistance = whole(2, 12);
    return numeric(
      `The battery gives ${current * resistance} V and the load is ${resistance} Ω. What is the current?`,
      undefined,
      current,
      [current + 1, current * 2, resistance],
      (n) => n + " A",
    );
  },
  () => {
    const n = whole(9, 30);
    return numeric("What is this binary number in decimal?", n.toString(2), n, [
      n + 1,
      n - 2,
      n + 4,
    ]);
  },
  () => {
    const small = whole(2, 4) * 5,
      ratio = whole(2, 5),
      speed = whole(3, 9) * 10 * ratio;
    return numeric(
      `A gear with ${small} teeth turns at ${speed} rpm and drives a gear with ${small * ratio} teeth. How fast does the second gear turn?`,
      undefined,
      speed / ratio,
      [speed * ratio, speed, speed / ratio + 10],
      (n) => n + " rpm",
    );
  },
];

// The first option is the right one.
const manners: [string, string, string, string][] = [
  [
    "Tell us about a time that a project went wrong.",
    "I told the team early, and we cut the scope",
    "It was the fault of my group",
    "My projects do not go wrong",
  ],
  [
    "Why do you want to work here?",
    "I use the product and know what I would fix",
    "You were next in the list",
    "My friend got an offer here",
  ],
  [
    "What do you do when you are stuck?",
    "I try for a while, then I ask with notes",
    "I wait until somebody sees it",
    "I delete the branch",
  ],
  [
    "You disagree with your manager. What now?",
    "I show my reasons, then support the decision",
    "I do it my way at night",
    "I agree and say nothing",
  ],
  [
    "What is your greatest weakness?",
    "I start too much at once, so I now keep a list",
    "I work too hard",
    "Mornings, evenings and meetings",
  ],
  [
    "A teammate is behind. What do you do?",
    "I ask what blocks them and offer help",
    "I finish their part and tell everyone",
    "I mention it in the review",
  ],
  [
    "Do you have any questions for us?",
    "What does a good first month look like?",
    "How soon can I take time off?",
    "No",
  ],
];

const sets: Record<Field, (() => Question)[]> = { code, finance, hardware };

// One question about the person, then questions about the work.
export function interviewFor(field: Field, count: number): Question[] {
  const [text, answer, ...wrong] = pick(manners);
  const deck: (() => Question)[] = [];
  while (deck.length < count - 1) deck.push(...shuffled(sets[field]));
  return [
    { text, answer, options: shuffled([answer, ...wrong]) },
    ...deck.slice(0, count - 1).map((make) => make()),
  ];
}
