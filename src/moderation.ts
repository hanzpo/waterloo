const lookalike: Record<string, string> = {
  0: "o",
  1: "i",
  3: "e",
  4: "a",
  5: "s",
  7: "t",
  8: "b",
  9: "g",
  "@": "a",
  $: "s",
  "!": "i",
  "|": "i",
  "€": "e",
  а: "a",
  е: "e",
  о: "o",
  і: "i",
  с: "c",
  р: "p",
  к: "k",
  г: "r",
  у: "y",
  х: "x",
  ԁ: "d",
  ɡ: "g",
};
const stretch = (word: string) => word.replace(/./g, "$&+");
const anywhere = new RegExp(
  [
    "nigger",
    "niggur",
    "nigga",
    "niggah",
    "nigguh",
    "nigglet",
    "niggress",
    "faggot",
    "fagot",
    "wetback",
    "raghead",
    "towelhead",
    "porchmonkey",
    "junglebunny",
    "golliwog",
    "beaner",
  ]
    .map(stretch)
    .join("|"),
  "g",
);
const whole = new RegExp(
  "^(?:" +
    [
      "nig",
      "nigg",
      "niga",
      "nigr",
      "fag",
      "faggy",
      "chink",
      "spic",
      "spick",
      "kike",
      "kyke",
      "gook",
      "coon",
      "jigaboo",
      "tranny",
      "trannie",
      "retard",
      "retarded",
      "dyke",
      "paki",
      "shemale",
    ]
      .map(stretch)
      .join("|") +
    ")s*$",
);

function letter(c: string) {
  const lower = c.toLowerCase();
  if (lookalike[lower]) return lookalike[lower];
  const base = lower.normalize("NFKD").replace(/\p{M}/gu, "");
  return /^[a-z]$/.test(base) ? base : "";
}

function flagged(text: string) {
  const chars = Array.from(String(text ?? ""));
  const hidden = new Array<boolean>(chars.length).fill(false);
  const stream: string[] = [],
    at: number[] = [],
    owner: number[] = [],
    words: { text: string; at: number[] }[] = [];
  let word: { text: string; at: number[] } | null = null;
  chars.forEach((c, i) => {
    if (/\s/.test(c)) {
      word = null;
      return;
    }
    const l = letter(c);
    if (!l) return;
    if (!word) words.push((word = { text: "", at: [] }));
    word.text += l;
    word.at.push(i);
    stream.push(l);
    at.push(i);
    owner.push(words.length);
  });
  const mark = (from: number, to: number) => hidden.fill(true, from, to + 1);
  for (const m of stream.join("").matchAll(anywhere)) {
    const i = m.index;
    if (m[0][0] === "n" && stream[i - 1] === "s" && owner[i - 1] === owner[i])
      continue;
    mark(at[i], at[i + m[0].length - 1]);
  }
  for (const w of words)
    if (whole.test(w.text)) mark(w.at[0], w.at[w.at.length - 1]);
  return { chars, hidden };
}

export function segments(text: string) {
  const { chars, hidden } = flagged(text);
  const out: { text: string; hidden: boolean }[] = [];
  chars.forEach((c, i) => {
    const last = out[out.length - 1];
    if (last && last.hidden === hidden[i]) last.text += c;
    else out.push({ text: c, hidden: hidden[i] });
  });
  return out;
}

export function censor(text: string) {
  const { chars, hidden } = flagged(text);
  return chars.map((c, i) => (hidden[i] && !/\s/.test(c) ? "•" : c)).join("");
}
