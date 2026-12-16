// The north end of E6 on p7 of the 2018 UAAC programme. Stations on the
// 4110px page are relative to (170,2055). The western and eastern stairs
// wind in opposite directions. Both reach the open gallery above 1802.
import type { Walls } from "./motion.ts";
import type { Point } from "./types.ts";
import type { Flight } from "./levels.ts";
import { axes, onPlan } from "./plan.ts";
import { flight, stairEdges } from "./levels.ts";
import { levels, station, rotation } from "./engineering-floor.ts";
import { engineeringDatum } from "./east-grade.ts";

export const woodbridge = {
  x: 465.04,
  z: -34.96,
  angle: 0.02125,
  scale: 0.01782,
};
const { x, z, angle, scale } = woodbridge;
const frame = axes(x, z, angle);
export const e6Point = (u: number, v: number) =>
  frame.point(u * scale, v * scale);
export const e6Plan = (x: number, z: number) =>
  frame.local(x, z).map((m) => m / scale);
export const e6Levels = [
  levels[0],
  engineeringDatum + 4.372,
  levels[2],
  engineeringDatum + 13.026,
  engineeringDatum + 17.423,
];
const [entry, , deck] = e6Levels;
const east = Math.PI / 2;
const entrance = (name: string, u: number, dir: number, internal = false) => ({
  ...frame.door(
    "E6",
    u * scale,
    244 * scale,
    dir,
    110 * scale,
    entry,
    internal,
  ),
  name,
  assist: true,
});
export const cores = [
  { name: "1804", reverse: false },
  { name: "1808", reverse: true },
];
export const reflect6 = (u: number, reverse: boolean) =>
  reverse ? 2152 - u : u;
export const columns6 = [421, 748, 1076, 1404, 1731];
export const e6Doors = [
  entrance("1801", 117, -east),
  entrance("1803", 2035, east),
  entrance("1801 inner", 286, -east, true),
  entrance("1803 inner", 1866, east, true),
  ...cores.flatMap(({ reverse }) =>
    e6Levels.map((y, i) => ({
      ...frame.door(
        "E6",
        reflect6(284, reverse) * scale,
        473 * scale,
        reverse ? -east : east,
        66 * scale,
        y,
        true,
      ),
      name: reverse ? "Stair A" : "Stair B",
      floor: i + 1,
      single: true,
      kind: "split",
      // At 1804 and 1808 the door is immediately alongside the turn.
      // Keep its sweep clear of the treads.
      swing: 1,
    })),
  ),
  {
    ...frame.door(
      "E6",
      286 * scale,
      244 * scale,
      -east,
      132 * scale,
      deck,
      true,
    ),
    name: "E6 bridge",
  },
  {
    building: "PSE",
    name: "E7 bridge",
    x: station(969, 635)[0],
    z: station(969, 635)[1],
    width: 30 * 0.07315,
    y: deck,
    angle: east + rotation,
    internal: true,
  },
];

// The two sides of the glazed link are not parallel at the bends.
// Each has a straight first run, a skew over the crossing and a short return.
export const e6Span = [
  [station(969, 606), station(969, 664)],
  [station(1025, 606), station(1025, 664)],
  [
    [447.089, -33.917],
    [446.967, -29.629],
  ],
  [
    [459.814, -32.921],
    [459.639, -28.693],
  ],
  [e6Point(38, 126), e6Point(38, 362)],
  [e6Point(286, 126), e6Point(286, 362)],
];
export const bridgePiers = [
  [453.537, -32.363, 0.429],
  [461.86, -32.164, 0.425],
];
const pathSide = (i: number) => e6Span.map((p) => p[i]);
const bridge = [...pathSide(0), ...pathSide(1).reverse()];

const side = (reverse: boolean, u: number, v: number) =>
  e6Point(reflect6(u, reverse), v);
const pt = (
  reverse: boolean,
  u: number,
  v: number,
  y: number,
): [number, number, number] => {
  const [x, z] = side(reverse, u, v);
  return [x, y, z];
};
const stairWidth = 68;
export const quarterTurns = [
  [244, 506, 244, 616, 7],
  [211, 651, 123, 651, 6],
  [89, 616, 89, 506, 7],
  [123, 473, 211, 473, 6],
];
export const pads = [
  [211, 282, 438, 506],
  [211, 282, 616, 686],
  [55, 123, 616, 686],
  [55, 123, 438, 506],
];
function stairRuns({ reverse }: { reverse: boolean }) {
  const turns: Flight[] = [];
  for (let j = 0; j < e6Levels.length - 1; j++) {
    const low = e6Levels[j],
      step = (e6Levels[j + 1] - low) / 26;
    let y = low;
    for (const [u, v, a, b, n] of quarterTurns) {
      const top = y + step * n;
      turns.push(
        flight(
          pt(reverse, u, v, y),
          pt(reverse, a, b, top),
          stairWidth * scale,
          n,
        ),
      );
      y = top;
    }
  }
  return turns;
}
export const e6Stairs = cores.map(stairRuns);
function stairY(index: number, u: number, v: number, h: number) {
  const flights = e6Stairs[index];
  // Each core has a single walkable surface per turn. Pick the nearest
  // revolution of the stair, including at the edge of a step after a
  // long frame. Choosing a nearby landing here can drop a floor mid-run.
  let arm: number, progress: number;
  if (v <= 506) {
    if (u >= 211) return nearest(h);
    arm = 3;
    progress = Math.max(0, (u - 123) / 88);
  } else if (v >= 616) {
    arm = 1;
    progress = Math.min(1, Math.max(0, (211 - u) / 88));
  } else if (u < 168) {
    arm = 2;
    progress = (616 - v) / 110;
  } else {
    arm = 0;
    progress = (v - 506) / 110;
  }
  let value!: number;
  for (let i = arm; i < flights.length; i += 4) {
    const stair = flights[i];
    const y = stair.surface(stair.run * progress);
    if (value === undefined || Math.abs(y - h) < Math.abs(value - h)) value = y;
  }
  return value;
}
export const westApron = { from: -134, to: 117, left: 166, right: 322 };
const nearest = (h: number) =>
  e6Levels.reduce((y, a) => (Math.abs(a - h) < Math.abs(y - h) ? a : y));
function inBridge(x: number, z: number, h: number) {
  return (
    Math.abs(h - deck) < 0.413 &&
    z > -34.4 &&
    z < -28.06 &&
    onPlan(x, z, bridge)
  );
}
export function e6Y(x: number, z: number, h: any) {
  if (x < 435.59 || x > 504 || z < -36 || z > -20) return;
  if (inBridge(x, z, h)) return deck;
  if (x < 462) return;
  const [u, v] = e6Plan(x, z);
  const { from, to, left, right } = westApron;
  if (u >= from && u < to && v >= left && v <= right)
    return (
      engineeringDatum + ((entry - engineeringDatum) * (u - from)) / (to - from)
    );

  if (v > 690 || v < 43 || u < 31 || u > 2121) return;
  if (v > 427 && (u < 284 || u > 1868)) {
    const index = u < 284 ? 0 : 1;
    return stairY(index, reflect6(u, index === 1), v, h);
  }
  if (u < 284 || u > 1868) {
    if (v < 117 || v > 371 || u < 116.999 || u > 2035.001 || h > entry + 1.08)
      return;
    return entry;
  }
  return nearest(h);
}
export function e6Location(x: number, z: number, h: number) {
  const y = e6Y(x, z, h);
  if (y === undefined) return "";
  if (inBridge(x, z, h)) return "E7 – E6 · Level 3 bridge";
  const [u, v] = e6Plan(x, z);
  if (u < 116.999) return "";
  if (v > 427 && (u < 284 || u > 1868))
    return "E6 · " + (u < 284 ? "West" : "East") + " stair";
  if (y === entry)
    return u < 286 || u > 1866
      ? "E6 · Entrance"
      : "E6 · Woodbridge Group Atrium";
  return y === e6Levels[1]
    ? "E6 · Atrium overlook"
    : "E6 · Level " + (e6Levels.indexOf(y) + 1);
}

export function e6Walls(walls: Walls) {
  const top = e6Levels.at(-1)!;
  const whole = walls.between(entry - 1.23, top + 1.82);
  const entryWall = walls.between(entry - 1.23, entry + 1.98);
  const line = (layer: Walls, points: number[][], high = true, r = 0.046) => {
    for (let i = 1; i < points.length; i++)
      layer.add(
        e6Point(...(points[i - 1] as [number, number])),
        e6Point(...(points[i] as [number, number])),
        r,
        high,
      );
  };
  for (const [i, { reverse }] of cores.entries()) {
    const sideLine = (layer: Walls, p: number[][], ...args: boolean[]) =>
      line(
        layer,
        p.map(([u, v]) => [reflect6(u, reverse), v]),
        ...args,
      );
    sideLine(entryWall, [
      [286, 44],
      [286, 118],
      [117, 118],
      [117, 189],
    ]);
    sideLine(entryWall, [
      [117, 299],
      [117, 370],
      [286, 370],
      [286, 418],
      [32, 418],
      [32, 2868],
      [reverse ? 367 : 423, 2868],
      [reverse ? 367 : 423, 3269],
      [1076, 3269],
    ]);
    sideLine(entryWall, [
      [286, 118],
      [286, 189],
    ]);
    sideLine(entryWall, [
      [286, 299],
      [286, 370],
    ]);
    const [x, z] = side(reverse, 149, 153);
    entryWall.add([x, z], [x, z], 0.149);
    sideLine(whole, [
      [284, 440],
      [55, 440],
      [55, 686],
      [282, 686],
      [284, 506],
    ]);
    sideLine(whole, [
      [284, 506],
      [284, 680],
      [401, 680],
      [401, 398],
    ]);
    for (const f of e6Stairs[i]) stairEdges(walls, f);
    // Guard the first and last landings where there is no adjacent flight.
    sideLine(
      entryWall,
      [
        [211, 439],
        [211, 506],
      ],
      false,
    );
    sideLine(
      walls.between(top - 0.7, top + 1.31),
      [
        [211, 506],
        [284, 506],
      ],
      false,
    );
  }
  line(whole, [
    [286, 44],
    [1866, 44],
  ]);
  for (const u of columns6) {
    const [x, z] = e6Point(u, 90);
    whole.add([x, z], [x, z], 0.359);
  }
  const link = walls.between(deck - 0.79, deck + 1.41);
  for (const i of [0, 1]) link.poly(pathSide(i));
  for (const [x, z, r] of bridgePiers) entryWall.add([x, z], [x, z], r);
  for (const [i, y] of e6Levels.entries()) {
    const layer = walls.between(y - 0.84, y + 1.41);
    if (i > 0) {
      line(layer, [
        [1849, 44],
        [1849, 418],
        [1866, 428],
        [1866, 439],
      ]);
      if (i === 2) {
        line(layer, [
          [296, 44],
          [296, 178],
        ]);
        line(layer, [
          [301, 310],
          [301, 418],
          [286, 428],
          [286, 439],
        ]);
      } else
        line(layer, [
          [303, 44],
          [303, 418],
          [286, 428],
          [286, 439],
        ]);
    }
    if (i === 1)
      line(
        layer,
        [
          [440, 44],
          [440, 268],
          [1712, 268],
          [1712, 44],
        ],
        false,
      );
    if (i === 2) {
      line(
        layer,
        [
          [1789, 111],
          [1789, 175],
        ],
        false,
        0.362,
      );
      line(
        layer,
        [
          [1741, 126],
          [1741, 160],
        ],
        false,
        0.184,
      );
    }
    if (i === 2)
      for (const u of [562, 894, 1239, 1566])
        line(
          layer,
          [
            [u - 84, 75],
            [u + 84, 75],
          ],
          false,
          0.233,
        );
    line(layer, [
      [401, 680],
      [401, 398],
      [777, 398],
      [777, 680],
      [1182, 680],
      [1182, 398],
      [1749, 398],
      [1749, 680],
      [1866, 680],
    ]);
    line(layer, [
      [866, 398],
      [1182, 398],
      [1182, 594],
      [866, 594],
      [866, 398],
    ]);
  }
}
