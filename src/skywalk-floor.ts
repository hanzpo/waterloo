import type { Walls } from "./motion.ts";
import { shopDatum } from "./east-grade.ts";
import { onPlan } from "./plan.ts";
import { flight, levelAt, stairEdges } from "./levels.ts";
import { decks } from "./davis-floor.ts";
import { levels, roomFrame } from "./engineering-axes.ts";

// The bridge link shares the long and short axes of 053E5 level 03.
// The doors sit in the first bay beyond the E5 facade.
const link = roomFrame(337, 793, "E5", 3);

// E3 service court, machine shop passage, E5 link. The lift labels the
// overpass 3. These are the same physical heights used at both ends.
// E3 floor 3 is eleven risers above the DC second-floor landing.
export const towerY = [shopDatum + 0.054, decks[1] + 11 * 0.165, levels[2]];
const [court, shop, deck] = towerY;
const east = Math.PI / 2;
export const skyDoors = [
  {
    name: "Service court",
    x: 304.524,
    y: court,
    z: 39.368,
    angle: east,
    width: 2.172,
  },
  ...[court, shop].map((y) => ({
    name: "Tower landing",
    x: 301.484,
    y,
    z: 39.86,
    angle: east,
    width: 1.456,
    single: true,
    kind: "link",
    internal: true,
  })),
  {
    name: "Bridge",
    x: 300.228,
    y: deck,
    z: 35.137,
    angle: Math.PI,
    width: 1.594,
    single: true,
    kind: "link",
    internal: true,
  },
  ...[19.803, 21.046].map((z, i) =>
    link.door("South passage", 22.91, z, Math.PI / 2, 1.236, {
      single: true,
      hinge: i === 0 ? 1 : -1,
      shopfront: true,
    }),
  ),
].map((d) => ({ building: "E3", ...d }));

// Glazed cheeks on the east landing. Starting at each lobby, take
// the north side up to the half landing and return on the south.
const towerSteps = [0, 1].map((n) => {
  const low = towerY[n],
    high = towerY[n + 1],
    mid = (low + high) / 2;
  return {
    low,
    high,
    mid,
    up: flight([298.858, low, 36.135], [295.136, mid, 36.135], 1.53, 14),
    back: flight([295.136, mid, 37.851], [298.858, high, 37.851], 1.53, 14),
  };
});
const climbs = towerSteps.flatMap((f) => [f.up, f.back]);

// Stations along the straight truss, the widening at the tower, the
// bend over the Laurel Trail steps and the short tangent at E5. Extrude
// each pair on these axes to keep the glass and railing on the same line.
const square = [
  [
    [298.059, 31.407],
    [298.059, 35.137],
  ],
  [
    [299.512, 31.087],
    [299.512, 35.137],
  ],
  [
    [301.085, 30.741],
    [301.085, 35.137],
  ],
  [
    [302.518, 30.424],
    [302.518, 34.827],
  ],
];
// The twelve chords on the Facilities drawing have different lengths on
// opposite sides. Each pair below is a mullion, going from the long straight
// to E5. The last four bays are the short tangent facing the red corridor.
const endBays = [
  [34.781, 29.632, 38.619, 28.932],
  [34.57, 28.704, 38.308, 27.538],
  [34.245, 27.797, 37.834, 26.181],
  [33.843, 26.923, 37.215, 24.901],
  [33.331, 26.119, 36.453, 23.694],
  [32.734, 25.373, 35.566, 22.597],
  [32.061, 24.728, 34.561, 21.608],
  [31.32, 24.141, 33.46, 20.75],
  [30.516, 23.648, 32.262, 20.022],
  [29.666, 23.269, 30.996, 19.459],
  [28.777, 22.999, 29.675, 19.047],
  [27.865, 22.838, 28.32, 18.794],
  [26.94, 22.776, 26.94, 18.711],
  [25.8, 22.776, 25.8, 18.711],
  [24.665, 22.776, 24.665, 18.711],
  [23.518, 22.776, 23.518, 18.711],
  [22.2376, 22.776, 22.2376, 18.711],
].map(([x, z, u, v]) => [link.at(x, z), link.at(u, v)]);

// The tower is slightly wider. Keep its own landing and the first
// square-ended bay, then divide the straight run between the surveyed ends.
const start = [
  [303.332, 30.321],
  [304.322, 34.269],
];
const straight = Array.from({ length: 38 }, (_, i) =>
  start.map(([x, z], side) => {
    const [u, v] = endBays[0][side];
    return [x + ((u - x) * i) / 38, z + ((v - z) * i) / 38];
  }),
);
const span = [...square, ...straight, ...endBays];
const outline = [...span.map(([n]) => n), ...span.map(([, s]) => s).reverse()];
export const columns = [
  [311.53, 30.395],
  [327.938, 26.348],
  link.at(37.121, 31.767),
  link.at(32.39, 22.446),
];

export function skyWalls(walls: Walls) {
  const low = walls.between(-1.7, 3.724);
  for (const [x, z] of columns) low.add([x, z], [x, z], 0.642);
  low.add([305.011, 35.977], [305.011, 37.685], 0.383, false);
  low.add([306.47, 35.46], [307.948, 35.46], 0.32, false);
  low.add([304.517, 41.003], [304.625, 43.706], 0.043);
  const line = (layer: Walls, list: number[], high = true, r = 0.052) => {
    for (let i = 2; i < list.length; i += 2)
      layer.add([list[i - 2], list[i - 1]], [list[i], list[i + 1]], r, high);
  };
  const upper = walls.between(deck - 1.037, deck + 1.873);
  // Keep shoulders inside the continuous handrail and between the posts.
  const handrail = 0.241;
  for (let i = 1; i < span.length; i++) {
    upper.add(span[i - 1][0], span[i][0], handrail);
    if (i > 2) upper.add(span[i - 1][1], span[i][1], handrail);
  }
  upper.add(span[0][0], span[0][1], 0.054);
  upper.add(span[0][1], [299.431, 35.137], 0.035);
  upper.add([301.025, 35.137], span[2][1], 0.036);
  // Outward-opening leaves either side of the fixed strike post.
  for (const [a, b] of [
    [18.711, 19.185],
    [20.421, 20.428],
    [21.664, 22.776],
  ])
    upper.add(link.at(22.91, a), link.at(22.91, b), 0.039);
  line(low, [304.524, 38.282, 304.524, 35.142, 302.6, 35.142]);
  line(low, [304.524, 40.454, 304.524, 40.996, 302.814, 40.996]);
  for (const y of towerY) {
    const layer = walls.between(y - 1.053, y + 1.126);
    line(layer, [293.313, 35.137, 299.431, 35.137]);
    if (y !== deck)
      line(layer, [299.431, 35.137, 301.484, 35.137, 301.484, 39.132]);
    else line(layer, [301.025, 35.137, 301.484, 35.137, 301.484, 40.996]);
    line(layer, [301.484, 40.588, 301.484, 40.996]);
    if (y === deck)
      line(layer, [301.484, 40.996, 293.313, 40.996, 293.313, 35.137]);
    if (y === court) {
      line(layer, [301.484, 40.996, 293.313, 40.996, 293.313, 40.641]);
      line(layer, [293.313, 38.895, 293.313, 35.137]);
    }
    if (y === shop) {
      line(layer, [304.524, 40.996, 289.71, 40.996]);
      line(layer, [289.71, 38.571, 293.313, 38.571, 293.313, 39.08]);
      line(layer, [293.313, 40.476, 293.313, 40.996]);
      line(layer, [301.484, 35.137, 304.524, 35.137, 304.524, 40.996]);
    }
    if (y !== deck)
      line(layer, [301.484, 38.107, 304.524, 38.107, 304.524, 35.137]);
    line(layer, [293.323, 38.665, 298.858, 38.665], false);
    line(layer, [293.323, 38.665, 293.323, 35.137]);
    line(layer, [295.126, 36.992, 298.858, 36.992], false);
    if (y === court) line(layer, [298.858, 36.992, 298.858, 38.665], false);
    if (y === deck) line(layer, [298.858, 35.137, 298.858, 36.992], false);
  }
  for (const stair of climbs) stairEdges(walls, stair);
  for (const { mid } of towerSteps)
    line(
      walls.between(mid - 0.642, mid + 0.761),
      [295.136, 35.291, 293.318, 35.291, 293.318, 38.684, 295.136, 38.684],
      false,
    );
}
export function skyY(x: number, z: number, h: number) {
  if (x < 289.71 || x > 373 || z < 3.38 || z > 40.997) return;
  if (z >= 35.137 && x < 304.53) {
    if (x <= 293.313 && Math.abs(h - shop) > 1.56) return;
    if (x < 295.14 && x >= 293.3 && z < 38.718)
      for (const { mid } of towerSteps)
        if (Math.abs(h - mid) < 0.156) return mid;
    return levelAt(x, z, h, towerY, climbs);
  }
  // Only the actual glass perimeter supports a player at bridge height.
  // The hillside, tracks and paths below keep their separate surfaces.
  if (Math.abs(h - deck) < 1.25 && onPlan(x, z, outline)) return deck;
  return undefined;
}
export function skyLocation(x: number, z: number, h: number) {
  if (skyY(x, z, h) === undefined) return "";
  if (z < 35.137) return "Engineering 5 · 3818 Bridge";
  if (Math.abs(h - court) < 0.07) return "E3 · Ring Road lobby";
  if (Math.abs(h - shop) < 0.07) return "E3 · Machine shop landing";
  if (Math.abs(h - deck) < 0.07) return "Engineering 3 · Bridge landing";
  return "Engineering 3 · Tower stair";
}
