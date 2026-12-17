import { galleryLevel } from "./pac-court-floor.ts";
import { middle, weights, cardio } from "./fitness-floor.ts";

// Set out from the black wall at the back of the weight room. A station
// point is always at floor height, not at the moving part's pivot.
const east = Math.PI / 2,
  west = -east,
  back = Math.PI;
export const strength = [],
  aerobic = [];
interface Gear {
  part: string | number;
  u: number;
  y: number;
  v: number;
  angle: number;
  width: number;
  depth: number;
  bar?: {
    part: string | number;
    u: number;
    y: number;
    v: number;
    angle: number;
    width: number;
    depth: number;
  };
  bench?: {
    part: string | number;
    u: number;
    y: number;
    v: number;
    angle: number;
    width: number;
    depth: number;
  };
}

function place(
  list: Gear[],
  part: string | number,
  u: number,
  y: number,
  v: number,
  angle: number,
  width: number,
  depth: number,
) {
  const gear: Gear = { part, u, y, v, angle, width, depth };
  list.push(gear);
  return gear;
}
function groupAt(u: number, y: number, v: number, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (
    part: string | number,
    x: number,
    h: number,
    z: number,
    turn: number,
    width?: number,
    depth?: number,
  ) =>
    place(
      strength,
      part,
      u + c * x + s * z,
      y + h,
      v - s * x + c * z,
      angle + turn,
      width!,
      depth!,
    );
}

// Black wall behind the maple platforms. Leave an approach at each
// end of each bank and preserve the two central rows of square columns.
const stands: [number, number, number, string, string?][] = [
  [51.436, -6.355, west, "WarriorLoaded"],
  [51.436, -3.578, west, "WarriorBar", "FlatBench"],
  [51.436, -0.772, west, "WarriorLoaded"],
  [51.436, 2.086, west, "WarriorBar"],
  [51.436, 4.933, west, "WarriorBar", "InclineBench"],
  [51.436, 7.715, west, "WarriorLoaded"],
  [43.471, -6.27, 0, "WarriorBar", "FlatBench"],
  [46.606, -6.27, 0, "WarriorLoaded"],
  [43.464, 7.58, back, "WarriorBar"],
  [46.642, 7.58, back, "WarriorBar", "FlatBench"],
];
const platforms: {
  part: string | number;
  u: number;
  y: number;
  v: number;
  angle: number;
  width: number;
  depth: number;
}[] = [];
for (const [u, v, a, bar, bench] of stands) {
  const at = groupAt(u, weights, v, a);
  const gear = at("WarriorRack", 0, 0, 0, 0, 2.39, 2.868);
  gear.bar = at(bar, 0, 1.385, -0.516, 0);
  if (bench) gear.bench = at(bench, 0, 0.076, -0.135, 0);
  platforms.push(gear);
}
const bridges: {
  part: string | number;
  u: number;
  y: number;
  v: number;
  angle: number;
  width: number;
  depth: number;
}[] = [];
// The lat and seated row towers share a weight stack. The bridge spans
// the open aisle and the short presses face out from the assembly.
for (const [u, v, a] of [
  [44.421, 0.353, 0],
  [43.584, 12.451, 0],
]) {
  const at = groupAt(u, weights, v, a);
  bridges.push(at("PullBridge", 0, 0, 0, 0));
  for (const s of [-1, 1]) {
    at("CableTower", 1.8 * s, 0, 0, -s * east, 0.68, 1.02);
    at("LatPulldown", 1.8 * s, 0, 1, 0, 0.991, 1.376);
    at("LowRow", 1.8 * s, 0, -1, back, 0.486, 1.512);
    at("TricepPress", 2.43 * s, 0, 0, s * east, 0.451, 0.706);
  }
}
for (const [u, y, v, a] of [
  [42.767, weights, 19.386, back],
  [47.79, weights, 19.386, back],
  [29.277, middle, -15.973, 0],
  [33.75, cardio, 17.816, back],
  [29.96, galleryLevel, -5.83, west],
]) {
  const at = groupAt(u, y, v, a);
  at("DumbbellsLight", 0, 0, 0, 0, 2.42, 0.734);
  at("DumbbellsHeavy", 2.513, 0, 0, 0, 2.42, 0.734);
}
for (const [u, y, v, a, type] of [
  [29.235, galleryLevel, -0.831, -0.717, "InclineBench"],
  [27.87, galleryLevel, -13.583, 0.164, "FlatBench"],
  [39.119, weights, -6.217, 0.172, "FlatBench"],
  [40.795, weights, -6.276, 0.093, "InclineBench"],
  [39.025, weights, -1.242, west, "FlatBench"],
  [39.092, weights, 1.227, west - 0.183, "InclineBench"],
  [39.36, weights, 4.724, back, "FlatBench"],
  [39.236, weights, 9.236, 0.084, "FlatBench"],
  [40.15, weights, 16.715, back - 0.14, "InclineBench"],
  [42.486, weights, 16.554, back, "FlatBench"],
  [45.612, weights, 16.399, back + 0.061, "InclineBench"],
  [47.737, weights, 16.438, back - 0.051, "FlatBench"],
  [30.487, middle, -13.222, -0.174, "InclineBench"],
  [32.291, middle, -13.319, 0.11, "FlatBench"],
  [31.831, cardio, 15.418, back - 0.147, "FlatBench"],
  [34.413, cardio, 15.326, back + 0.082, "InclineBench"],
] satisfies [number, number, number, number, string][])
  place(strength, type, u, y, v, a, 0.575, 1.287);

for (const [u, y, a, indices, part] of [
  [
    26.909,
    middle,
    east,
    [-9.244, -7.342, -3.565, 3.408, 5.509, 8.506],
    "ChestPress",
  ],
  [26.941, middle, east, [-1.837, 0.012, 1.881, 13.167], "LegExtension"],
  [31.559, middle, west, [-9.642, -7.821, 6.872, 8.758], "ChestPress"],
  [31.491, middle, west, [-6.056, 4.868, 10.734], "LegExtension"],
  [25.161, cardio, east, [-8.789, -6.816, -3.31, 9.314, 11.174], "ChestPress"],
  [25.08, cardio, east, [-1.13, 4.596, 6.474, 14.194], "LegExtension"],
] satisfies [number, number, number, number[], string][])
  for (const v of indices) place(strength, part, u, y, v, a, 1.271, 1.018);

const sizes: Record<string, number[]> = {
  Treadmill: [0.867, 2.12],
  RowErg: [0.585, 2.402],
  SkiErg: [0.586, 1.224],
  Elliptical: [0.661, 1.99],
  AscentTrainer: [0.71, 1.735],
  AirBike: [0.684, 1.339],
  ClimbMill: [1.009, 1.601],
  SDrive: [0.847, 1.9],
  SForce: [0.634, 1.719],
};
function row(part: string, u: number, angle: number, stations: number[]) {
  for (const v of stations)
    place(
      aerobic,
      part,
      u,
      cardio,
      v,
      angle,
      ...(sizes[part] as [number, number]),
    );
}
// The manual treadmills in the Warrior Zone face the glass above
// the home bench. Leave a clear path between them and the free weights.
for (const v of [-8.05, -6.63, -5.21, -3.79])
  place(
    aerobic,
    "SDrive",
    25.47,
    galleryLevel,
    v,
    east,
    ...(sizes.SDrive as [number, number]),
  );
// Frames facing the SLC windows and their staggered boarding space.
// The central strip below the four skylights stays clear.
row(
  "Treadmill",
  46.87,
  west,
  [
    -8.391, -7.149, -5.907, -4.665, -3.423, -0.672, 0.57, 1.812, 3.054, 4.296,
    6.862, 8.104, 9.346, 10.588,
  ],
);
row("SDrive", 46.87, west, [12.047, 13.334, 14.621]);
row("SForce", 46.873, west, [16.482, 17.671, 18.864]);
row("RowErg", 42.888, west, [-7.708, -6.553, -5.398, -4.243]);
row("SkiErg", 42.528, west, [-1.704, -0.461]);
row("Elliptical", 37.484, east, [-8.394, -7.101, -5.808, -4.515, -3.222]);
row(
  "AscentTrainer",
  37.446,
  east,
  [-1.786, -0.677, 0.432, 1.541, 2.65, 3.759, 4.868, 5.977, 7.086, 8.195],
);
row("AirBike", 37.376, east, [10.648, 11.835, 13.022]);
row("ClimbMill", 28.873, west, [-3.517, -2.133, -0.749]);
row("AirBike", 28.899, west, [1.019, 2.242, 3.465]);
row("SForce", 43.267, west, [4.803, 5.937, 7.071]);
row("RowErg", 43.769, west, [11.25, 12.352, 13.454, 14.556]);
