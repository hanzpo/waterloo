// Keep palette indices stable when adding choices. The portrait uses the
// original MakeHuman mesh name for each cut, with fitted variants at the end.
export const cuts: [string, string | null][] = [
  ["Brush back", "short01"],
  ["Short crop", "short02"],
  ["Side part", "short03"],
  ["Buzz cut", "short04"],
  ["Curls", "afro01"],
  ["Ponytail", "ponytail01"],
  ["Layered bob", "bob01"],
  ["Straight bob", "bob02"],
  ["Long", "long01"],
  ["Braid", "braid01"],
  ["Shaved", null],
  ["High top", "afro01"],
  ["Shoulder length", "bob01"],
  ["High ponytail", "ponytail01"],
  ["Side sweep", "short03"],
  ["Long bob", "bob02"],
  ["Short curls", "afro01"],
];
const accents = [
  ["Ivory", "#fbf2df"],
  ["Ink", "#191c26"],
  ["Stone", "#9da7b7"],
  ["Gold", "#eab436"],
  ["Orange", "#e46b2c"],
  ["Red", "#bc283b"],
  ["Blush", "#e899bd"],
  ["Violet", "#8851b9"],
  ["Blue", "#3856cc"],
  ["Teal", "#238686"],
];
const iris = [
  ["Dark brown", "#503022"],
  ["Amber", "#a76a31"],
  ["Hazel", "#8b772e"],
  ["Green", "#568258"],
  ["Sea glass", "#509895"],
  ["Blue", "#4279aa"],
  ["Grey", "#889399"],
  ["Violet", "#9175bb"],
  ["Ice", "#b4d2e5"],
  ["Auburn", "#763429"],
];
export const swatches: Record<string, string[][] | [string, string | null][]> =
  {
    // Both rows run from light to dark. Labels are for screen readers only.
    skin: [
      "#f3d3bd",
      "#e7b999",
      "#d4a485",
      "#c48f68",
      "#ab7653",
      "#8d583d",
      "#79462f",
      "#643822",
      "#4d2d22",
      "#3b251f",
      "#ffe2d5",
      "#f1bfb2",
      "#dba798",
      "#bf8879",
      "#a46c60",
      "#89574d",
      "#704239",
      "#58352d",
      "#442b29",
      "#2d1e1f",
    ].map((hex, i) => [`Skin tone ${i + 1}`, hex]),
    shade: [
      ["Black", "#151217"],
      ["Espresso", "#2d1d19"],
      ["Chestnut", "#5b3325"],
      ["Copper", "#a74b29"],
      ["Honey", "#c3975d"],
      ["Blonde", "#e4c595"],
      ["Silver", "#b5bbc1"],
      ["Platinum", "#eaded3"],
      ["Cherry", "#892339"],
      ["Rose", "#d47896"],
      ["Plum", "#633457"],
      ["Violet", "#7246a0"],
      ["Cobalt", "#284c99"],
      ["Teal", "#227575"],
      ["Mint", "#6abea2"],
      ["Forest", "#255438"],
      ["Tangerine", "#db6926"],
      ["Scarlet", "#be2028"],
      ["Lilac", "#b09bd5"],
      ["Sky", "#74b2da"],
    ],
    iris,
    lipColour: [
      ["Natural", null],
      ["Nude rose", "#b86d63"],
      ["Coral", "#d85d45"],
      ["Crimson", "#ab1e30"],
      ["Berry", "#742344"],
      ["Dark plum", "#381932"],
      ["Mauve", "#a45873"],
      ["Fuchsia", "#c82c78"],
      ["Cocoa", "#6e3730"],
      ["Onyx", "#231e26"],
    ] satisfies [string, string | null][],
    fabric: [
      ["Original", null],
      ["Chestnut", "#693e32"],
      ["Sand", "#a39a82"],
      ["Charcoal", "#343640"],
      ["Denim", "#465879"],
      ["Olive", "#656240"],
      ["Mustard", "#c48d24"],
      ["Wine", "#842739"],
      ["Pine", "#1f635a"],
      ["Ivory", "#d7d0bf"],
      ["Ink", "#16191f"],
      ["Navy", "#1d2e51"],
      ["Royal blue", "#244ca4"],
      ["Sky", "#69a5c7"],
      ["Seafoam", "#58a698"],
      ["Fern", "#568453"],
      ["Saffron", "#d97827"],
      ["Scarlet", "#ae2332"],
      ["Rose", "#ce8298"],
      ["Lilac", "#927cb1"],
    ] satisfies [string, string | null][],
    pants: [
      ["Original", null],
      ["Black", "#242328"],
      ["Stone", "#b2a68f"],
      ["Indigo", "#2c3f68"],
      ["Washed blue", "#708299"],
      ["Khaki", "#665e44"],
      ["White", "#d6d4cc"],
      ["Slate", "#4b515a"],
      ["Moss", "#414d33"],
      ["Oxblood", "#652736"],
    ] satisfies [string, string | null][],
    shoes: [
      ["Original", null],
      ["Black", "#27262a"],
      ["White", "#f4efe4"],
      ["Brick", "#8c3830"],
      ["Tan", "#ae8259"],
      ["Gold", "#deaa30"],
      ["Rose", "#cb759b"],
      ["Lilac", "#8564b4"],
      ["Cobalt", "#305dc0"],
      ["Jade", "#217469"],
    ] satisfies [string, string | null][],
    tips: accents,
    shadow: [
      ["None", null],
      ["Smoke", "#201d26"],
      ["Mocha", "#663930"],
      ["Bronze", "#aa5d32"],
      ["Rose", "#b73d65"],
      ["Plum", "#5a2546"],
      ["Lilac", "#9169cb"],
      ["Cobalt", "#1d4ba5"],
      ["Turquoise", "#147876"],
      ["Emerald", "#124728"],
    ] satisfies [string, string | null][],
    hatColour: [
      ["Black", "#191b21"],
      ["Cream", "#e4daca"],
      ["Grey", "#707680"],
      ["Navy", "#243352"],
      ["Blue", "#2957b6"],
      ["Pine", "#1d5b4c"],
      ["Gold", "#edb727"],
      ["Red", "#b32434"],
      ["Pink", "#d082a8"],
      ["Plum", "#623577"],
    ],
    metal: [
      ["Original", null],
      ["Silver", "#a9b4bd"],
      ["Gold", "#ce9744"],
      ["Rose gold", "#c78772"],
      ["Graphite", "#26262c"],
      ["Ruby", "#922336"],
      ["Amethyst", "#8058a3"],
      ["Sapphire", "#294d95"],
      ["Emerald", "#126856"],
      ["Pearl", "#e9dfce"],
    ] satisfies [string, string | null][],
    accent: accents,
  };
const width = ["Very narrow", "Narrow", "Default", "Wide", "Very wide"];
const size = ["Very slim", "Slim", "Default", "Full", "Very full"];
export const standardFit: Record<string, number> = {
  shoulders: 2,
  chest: 2,
  arms: 2,
  waist: 2,
  hips: 2,
  legs: 2,
};
export const choices: Record<string, string[]> = {
  sex: ["Male", "Female"],
  face: ["01", "02", "03", "04", "05", "06"],
  outfit: ["Field jacket", "Ringer tee", "Button-down", "Crew tee"],
  build: ["Regular", "Lean", "Athletic", "Broad", "Stocky", "Tapered"],
  shoulders: width,
  chest: size,
  arms: size,
  waist: width,
  hips: width,
  legs: size,
  shape: ["Natural", "Oval", "Round", "Square", "Diamond"],
  jaw: ["Natural", "Tapered", "Square", "Defined", "Short"],
  eyes: ["Natural", "Open", "Narrow", "Upturned", "Downturned"],
  nose: ["Natural", "Narrow", "Wide", "Upturned", "Aquiline", "Short"],
  lips: ["Natural", "Wide", "Full", "Thin"],
  brow: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
  hair: cuts.map(([label]) => label),
  beard: [
    "None",
    "Stubble",
    "Moustache",
    "Goatee",
    "Short beard",
    "Chin strap",
    "Soul patch",
    "Sideburns",
  ],
  glasses: [
    "None",
    "Round",
    "Rectangular",
    "Tortoise",
    "Sunglasses",
    "Cat-eye",
    "Aviators",
    "Round shades",
    "Octagonal",
  ],
  complexion: [
    "Clear",
    "Freckles",
    "Beauty mark",
    "Heavy freckles",
    "Moles",
    "Rosy cheeks",
  ],
  otherEye: ["Match", ...iris.map(([name]) => name)],
  dye: ["Solid", "Ombré", "Split", "Streaks", "Frosted"],
  liner: ["None", "Fine", "Winged", "Smoky", "Double wing"],
  blush: ["None", "Peach", "Rose", "Berry", "Terracotta"],
  ink: [
    "None",
    "Stars",
    "Heart",
    "Lightning",
    "Racing stripes",
    "Circuit",
    "Crescent",
  ],
  scar: ["None", "Brow", "Cheek", "Nose bridge", "Lip"],
  hat: [
    "None",
    "Ball cap",
    "Backwards cap",
    "Beanie",
    "Bucket hat",
    "Headphones",
  ],
  earrings: [
    "None",
    "Studs",
    "Small hoops",
    "Large hoops",
    "Drops",
    "Double hoops",
  ],
  piercing: [
    "None",
    "Nose stud",
    "Nose ring",
    "Septum",
    "Snake bites",
    "Brow bar",
  ],
  pattern: [
    "Solid",
    "Stripes",
    "Varsity",
    "Plaid",
    "Argyle",
    "Polka dots",
    "Two-tone",
    "Gradient",
    "Pinstripes",
  ],
  ...Object.fromEntries(
    Object.entries(swatches).map(([k, v]) => [k, v.map(([name]) => name)]),
  ),
};

// The order on the wire is independent of the layout of the editor and its palettes.
const fields = [
  "sex",
  "face",
  "outfit",
  "build",
  "shape",
  "jaw",
  "eyes",
  "nose",
  "lips",
  "brow",
  "hair",
  "beard",
  "glasses",
  "complexion",
  "otherEye",
  "dye",
  "liner",
  "blush",
  "ink",
  "scar",
  "hat",
  "earrings",
  "piercing",
  "pattern",
  "skin",
  "shade",
  "iris",
  "lipColour",
  "fabric",
  "pants",
  "shoes",
  "tips",
  "shadow",
  "hatColour",
  "metal",
  "accent",
  "shoulders",
  "chest",
  "arms",
  "waist",
  "hips",
  "legs",
];
export const initial: Record<string, number> = {
  ...Object.fromEntries(fields.map((key) => [key, 0])),
  ...standardFit,
  skin: 3,
  shade: 2,
};

// These radices are the exact order and sizes of the first editor. Older
// browsers can still see characters that only use the original options.
const original: Record<string, number> = {
  sex: 2,
  face: 3,
  outfit: 4,
  build: 4,
  shape: 5,
  jaw: 5,
  eyes: 5,
  nose: 6,
  lips: 4,
  brow: 12,
  hair: 11,
  beard: 5,
  glasses: 5,
  complexion: 3,
  skin: 10,
  shade: 14,
  iris: 8,
  lipColour: 6,
  fabric: 10,
  pants: 6,
  shoes: 4,
};
const legacy = Object.keys(original);
export const combinations = Object.values(original).reduce((a, b) => a * b, 1);

// A v2 profile uses a single base-36 digit per selector, so additions never
// change the meaning of another field or risk rounding off a saved value.
// Keep the field order stable. Only canonical, in-range digits are accepted.
const prefix = "v2.";
const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
export function validProfile(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length !== fields.length + prefix.length ||
    !value.startsWith(prefix)
  )
    return false;
  for (let i = 0; i < fields.length; i++) {
    const n = alphabet.indexOf(value[i + prefix.length]);
    if (n < 0 || n >= choices[fields[i]].length) return false;
  }
  return true;
}
export function profileIndex(value: string, key: string) {
  return alphabet.indexOf(value[prefix.length + fields.indexOf(key)]);
}

export function pack(traits: Record<string, number>) {
  let extended = false;
  for (const key of fields) {
    const n = traits[key];
    if (
      !Number.isInteger(n) ||
      n < 0 ||
      n >= choices[key].length ||
      n >= alphabet.length
    )
      throw Error("Unknown " + key);
    if (key in original ? n >= original[key] : n !== initial[key])
      extended = true;
  }
  if (extended)
    return prefix + fields.map((key) => alphabet[traits[key]]).join("");
  let value = 0;
  for (let i = legacy.length - 1; i >= 0; i--) {
    const key = legacy[i];
    value = value * original[key] + traits[key];
  }
  return value;
}
export function unpack(value: string | number) {
  if (typeof value === "string")
    return Object.fromEntries(
      fields.map((key, i) => [
        key,
        alphabet.indexOf((value as string)[prefix.length + i]),
      ]),
    );
  const result: Record<string, number> = { ...initial };
  for (const key of legacy) {
    const count = original[key];
    result[key] = value % count;
    value = Math.floor(value / count);
  }
  return result;
}
const plain = [40, 3, 0.8, 0.6, 0.4, 0.4, 0.3, 0.3, 0.2, 0.2];
const makeup = { liner: [94, 4, 1, 0.6, 0.4], blush: [96, 2, 1.5, 0.2, 0.3] };
const odds = {
  male: {
    hair: [12, 18, 12, 9, 4, 1, 0.4, 0.4, 2, 0.4, 4, 2, 2, 0.2, 9, 0.4, 7],
    beard: [46, 22, 4, 7, 14, 3, 1, 3],
    earrings: [90, 7, 2.5, 0.2, 0.2, 0.1],
    lipColour: [97, 2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.05, 0.1, 0.05],
    shadow: [98, 1, 0.5, 0.2, 0.1, 0.1, 0.05, 0.02, 0.02, 0.02],
    ...makeup,
  },
  female: {
    hair: [1, 2, 2, 0.5, 5, 12, 8, 6, 18, 6, 0.3, 1, 14, 8, 3, 8, 4],
    beard: [1, 0, 0, 0, 0, 0, 0, 0],
    earrings: [42, 30, 14, 5, 7, 2],
    lipColour: [58, 15, 4, 6, 4, 1, 6, 1.5, 4, 0.5],
    shadow: [64, 9, 11, 7, 3, 2, 1.5, 0.6, 0.6, 0.6],
    liner: [62, 22, 9, 5, 2],
    blush: [66, 13, 12, 2, 7],
  },
  any: {
    shade: [30, 25, 18, 4, 9, 8, 1.5, 1, ...Array(12).fill(0.25)],
    dye: [93, 3, 0.5, 3, 0.5],
    iris: [46, 6, 12, 7, 1, 19, 5, 0.1, 0.5, 2],
    otherEye: [99.5, ...Array(10).fill(0.05)],
    glasses: [64, 5, 14, 8, 3, 2, 2, 0.5, 1.5],
    complexion: [58, 14, 10, 4, 9, 5],
    ink: [97, ...Array(6).fill(0.5)],
    scar: [96, 1, 1.2, 0.8, 1],
    hat: [76, 9, 3, 6, 1.5, 4.5],
    piercing: [93, 4, 1.6, 1, 0.2, 0.2],
    pattern: [72, 7, 3, 6, 0.6, 0.6, 5, 0.8, 4],
    fabric: [
      34, 6, 6, 10, 8, 5, 2, 2, 3, 4, 8, 7, 1.5, 1.5, 0.6, 1, 0.5, 0.6, 0.5,
      0.5,
    ],
    pants: [34, 18, 8, 13, 10, 8, 2, 5, 1.5, 0.5],
    shoes: [30, 26, 26, 2, 9, 0.3, 0.6, 0.3, 0.7, 0.8],
    hatColour: [30, 8, 14, 18, 6, 6, 2, 5, 1, 1],
    metal: [30, 34, 22, 6, 5, 0.6, 0.6, 0.6, 0.6, 0.6],
    accent: plain,
    tips: plain,
  },
};
function pick(weights: number[], count: number, random: () => number) {
  const w = Array.from({ length: count }, (_, i) => weights[i] ?? 0.2);
  let left = random() * w.reduce((sum, v) => sum + v, 0);
  for (let i = 0; i < count; i++) if ((left -= w[i]) < 0) return i;
  return 0;
}
export function shuffle(
  traits:
    | Record<string, number>
    | typeof initial
    | {
        sex?: number;
        face?: number;
        skin?: number;
        shade?: number;
        shoulders?: number;
        chest?: number;
        arms?: number;
        waist?: number;
        hips?: number;
        legs?: number;
      },
  random = Math.random,
) {
  const next: Record<string, number> = {};
  const table = {
    ...odds.any,
    ...(traits.sex === 1 ? odds.female : odds.male),
  };
  for (const key of fields) {
    const count = choices[key].length;
    next[key] = table[key as keyof typeof table]
      ? pick(table[key as keyof typeof table], count, random)
      : Math.floor(random() * count);
  }
  next.sex = traits.sex!;
  Object.assign(next, standardFit);
  if (next.face === traits.face)
    next.face = (traits.face + 1) % choices.face.length;
  return next;
}
export const styled = Object.keys(odds.female);
export const starter = (random = Math.random) =>
  shuffle({ sex: Number(random() < 0.5), face: -1 }, random);
