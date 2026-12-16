import { junctionTime } from "./king-university-signals.ts";

// Region of Waterloo intersection 23, pattern 1. Hold each movement for
// its maximum allocation with both pedestrian calls present. Both side
// streets share a phase, but the two mainline left turns finish apart.
export const states = [
  // Columbia east, west, Hagey, east left, west left, Hagey left, two walks
  "RRRGGRSS",
  "RRRGARSS",
  "RRRGRRSS",
  "GRRGRRSS",
  "GRRARRSS",
  "GRRRRRSS",
  "GGRRRRWS",
  "GGRRRRSS",
  "GGRRRR S",
  "AARRRRSS",
  "RRRRRRSS",
  "RRRRRGSS",
  "RRRRRASS",
  "RRGRRRSW",
  "RRGRRRSS",
  "RRGRRRS ",
  "RRARRRSS",
  "RRRARRSS", // Phillip has a one second interval after the west left arrow.
];

const flash = (t: number, a: number, b: number) =>
  Math.floor(t * 2) & 1 ? b : a;

function hagey(t: number) {
  if (t < 8.1) return 0;
  if (t < 11.1) return 1;
  if (t < 12.1) return 2;
  if (t < 20.2) return 3;
  if (t < 23.2) return 4;
  if (t < 24.2) return 5;
  if (t < 33.8) return 6;
  if (t < 57.8) return flash(t, 7, 8);
  if (t < 61.5) return 9;
  if (t < 64.9) return 10;
  if (t < 73) return 11;
  if (t < 76) return 12;
  if (t < 77) return 10;
  if (t < 86) return 13;
  if (t < 100) return flash(t, 14, 15);
  if (t < 102.9) return 14;
  if (t < 106.2) return 16;
  return 10;
}

// Region timing sheet 20, August 2025, weekday AM pattern 1. Use full
// calls each cycle. The main green begins at the 30 percent offset. The
// westbound left clears before the eastbound one. The southbound advance
// in the midday program is absent in this pattern.
function phillip(t: number) {
  if (t < 7) return 0;
  if (t < 10) return 1;
  if (t < 11) return 17;
  if (t < 13) return 4;
  if (t < 14) return 5;
  if (t < 37) return 6;
  if (t < 50) return flash(t, 7, 8);
  if (t < 54) return 9;
  if (t < 56) return 10;
  if (t < 66) return 11;
  if (t < 69) return 12;
  if (t < 70) return 10;
  if (t < 81) return 13;
  if (t < 94) return flash(t, 14, 15);
  if (t < 98) return 16;
  return 10;
}

// A simulated full call cycle.
function longfellow(t: number) {
  if (t < 57) return 6;
  if (t < 61) return 9;
  if (t < 63) return 10;
  if (t < 73) return 13;
  if (t < 92) return flash(t, 14, 15);
  return 10;
}

// Approximate daylight cycle with two all-red intervals.
function university(t: number) {
  if (t < 27) return 0;
  if (t < 37) return flash(t, 1, 2);
  if (t < 41) return 3;
  if (t < 43) return 4;
  if (t < 64) return 5;
  if (t < 74) return flash(t, 6, 7);
  if (t < 78) return 8;
  return 4;
}

// A left turn can go on its arrow or on the green for its approach.
const lamp = (letter: string) => "RAG".indexOf(letter);
const region = states.map((s) => {
  const through = [...s.slice(0, 3)].map(lamp);
  return [
    ...through,
    ...through.map((aspect, i) => Math.max(aspect, lamp(s[i + 3]))),
  ];
});
// University Avenue, cross street.
const avenue = [
  [2, 0],
  [2, 0],
  [2, 0],
  [1, 0],
  [0, 0],
  [0, 2],
  [0, 2],
  [0, 2],
  [0, 1],
];

// Cycle offset and length, phase at each second, aspects in that phase and
// the two pedestrian clearances.
const junctions: any = {
  columbiaHagey: [0, 110, hagey, region, [33.8, 57.8], [86, 100]] as [
    number,
    number,
    (t: number) => number,
    number[][],
    number[],
    number[],
  ],
  columbiaPhillip: [84, 100, phillip, region, [37, 50], [81, 94]] as [
    number,
    number,
    (t: number) => number,
    number[][],
    number[],
    number[],
  ],
  westmountLongfellow: [0, 95, longfellow, region, null, [73, 92]] as [
    number,
    number,
    (t: number) => number,
    number[][],
    null,
    number[],
  ],
  universitySeagram: [0, 80, university, avenue] as [
    number,
    number,
    (t: number) => number,
    number[][],
  ],
  universityPhillip: [17, 80, university, avenue] as [
    number,
    number,
    (t: number) => number,
    number[][],
  ],
  universityLester: [35, 80, university, avenue] as [
    number,
    number,
    (t: number) => number,
    number[][],
  ],
};

// Junction, column, stop line, inward normal and distance to clear.
export const campusBars: [
  string,
  number,
  number,
  number,
  number,
  number,
  number,
][] = [
  ["columbiaHagey", 0, -10.4, -449, 1, 0, 44],
  ["columbiaHagey", 1, 40.95, -463, -1, 0, 46],
  ["columbiaHagey", 5, 6, -476.8, 0, 1, 58],
  ["columbiaHagey", 5, 18, -438.5, 0, -1, 58],
  ["columbiaPhillip", 0, 572.35, -443, 1, 0.04, 48],
  ["columbiaPhillip", 4, 611.1, -450, -1, 0, 58],
  ["columbiaPhillip", 5, 593.3, -426.1, 0.05, -1, 54],
  ["universitySeagram", 0, 251.3, 387.1, -0.745, 0.667, 58],
  ["universitySeagram", 0, 234, 422.3, 0.729, -0.684, 58],
  ["universityPhillip", 0, 626.5, 170, -1, 0, 50],
  ["universityPhillip", 0, 598.4, 181, 0.99, -0.13, 50],
  ["universityPhillip", 1, 606.8, 159, 0, 1, 50],
  ["universityLester", 0, 828, 171.5, -1, 0, 42],
  ["universityLester", 0, 809, 182, 0.93, -0.36, 42],
];

function into(
  junction: [
    number,
    number,
    (t: number) => number,
    number[][],
    (number[] | null | undefined)?,
    (number[] | undefined)?,
  ],
  clock: number,
) {
  const [offset, period] = junction;
  const time = clock + offset;
  return time - period * Math.floor(time / period);
}

export function campusPhase(key: string, clock = junctionTime()) {
  const junction = junctions[key];
  return junction[2](into(junction, clock));
}

export function campusAspect(key: string, clock: number) {
  const junction = junctions[key];
  return junction?.[3][junction[2](into(junction, clock))];
}

// Seconds left on one of the two pedestrian countdowns.
export function campusCount(key: string, side: number, clock = junctionTime()) {
  const span = junctions[key][4 + side];
  if (!span) return 0;
  const t = into(junctions[key], clock);
  return t >= span[0] && t < span[1] ? Math.ceil(span[1] - t) : 0;
}
