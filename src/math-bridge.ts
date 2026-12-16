import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import { PI, textures as t } from "./build.ts";
import {
  westFlight,
  upperTurn,
  turn,
  third,
  second,
  linkProfile,
  linkWalls,
} from "./math-link.ts";
import { first } from "./mc-floor.ts";
import { westLandings } from "./mc-grid.ts";
import { lowerTurn } from "./math-link.ts";
import { halfStorey, westTreads } from "./mc-stair.ts";

const handrail = 0xb3aea7,
  dark = 0x353836,
  enamel = 0xdad3c7;
function passage(b: Build) {
  // Exposed steel, pressure caps, soffit, glass fins and the roof are in
  // MC.blend. These walking faces follow the three ramps on the drawing.
  for (let j = 1; j < linkProfile.length; j++) {
    const [n, y] = linkProfile[j - 1],
      [s, h] = linkProfile[j];
    const left = 33.138,
      right = 35.716;
    b.face(
      [
        [left, y, n],
        [left, h, s],
        [right, h, s],
        [right, y, n],
      ],
      t.slateTile,
      [
        [left, n],
        [left, s],
        [right, s],
        [right, n],
      ],
    );
    b.box(34.427, y + 0.003, n, 2.547, 0.008, 0.024, handrail);
    for (const x of [33.496, 35.355]) {
      if (x > 34 && j === 1) {
        // The approach from 3084B opens on this side.
        b.tube([x, y + 0.915, -71.911], [x, y + 0.915, s], 0.042, handrail);
        for (const z of [-71.911, -70.53, s])
          b.pole(x, y + 0.456, z, 0.036, 0.921, handrail);
        continue;
      }
      b.tube([x, y + 0.915, n], [x, h + 0.915, s], 0.042, handrail);
      const length = Math.hypot(s - n, h - y);
      const count = Math.ceil(length / 1.82);
      for (let i = 0; i < count; i++) {
        const v = i / count,
          z = n + (s - n) * v,
          base = y + (h - y) * v;
        b.pole(x, base + 0.453, z, 0.038, 0.913, handrail);
        b.pole(x, base + 0.028, z, 0.087, 0.05, dark);
      }
      const outside = x > 34 ? 35.635 : 33.22;
      b.box(
        outside,
        (y + h) / 2 - 0.298,
        (n + s) / 2,
        0.111,
        0.774,
        length,
        0x414856,
        0,
        -Math.atan2(h - y, s - n),
      );
    }
  }
  for (const [x, z, a, name] of [
    [42.184, -73.964, -PI / 2, "MC   3   /   Mathematics & Computer"],
    [42.434, -73.964, PI / 2, "QNC   /   Quantum Nano Centre"],
    [34.436, -44.062, 0, "MC   /   Mathematics & Computer"],
    [34.436, -44.319, PI, "QNC   2   /   Quantum Nano Centre"],
  ] as [number, number, number, string][]) {
    b.sign(
      x,
      (x < 40 ? 4.01 : third) + 2.789,
      z,
      2.112,
      0.277,
      a,
      name,
      "#17262c",
    );
  }
}
export function bridgeAndStairs(b: Build, walls: Walls) {
  linkWalls(walls);
  passage(b);
  function slab(
    l: number,
    r: number,
    n: number,
    s: number,
    y: number,
    colour = enamel,
  ) {
    b.box((l + r) / 2, y - 0.132, (n + s) / 2, r - l, 0.256, s - n, colour);
    b.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      t.tile,
    );
  }
  function partition(
    l: number,
    r: number,
    n: number,
    s: number,
    bottom: number,
    top: number,
    c = enamel,
  ) {
    b.box(
      (l + r) / 2,
      (bottom + top) / 2,
      (n + s) / 2,
      r - l,
      top - bottom,
      s - n,
      c,
    );
  }
  for (const f of westFlight) westTreads(b, f);
  halfStorey(b, lowerTurn, "1.5");
  halfStorey(b, turn, "2.5");
  halfStorey(b, upperTurn, "3.5");
  slab(30.39, 32.99, -80.404, -75.383, turn);
  slab(30.39, 32.99, -80.404, -75.383, upperTurn);
  const top = westLandings.at(-1)!.y;
  partition(30.347, 30.517, -80.394, -75.344, 9.594, top + 3.302);
  partition(30.481, 35.695, -80.462, -80.253, 9.554, top + 3.302);
  partition(30.481, 35.693, -75.541, -75.324, 9.554, top + 3.302);
  partition(35.693, 39.317, -75.409, -75.271, 9.583, top + 3.302);
  partition(39.301, 39.448, -80.331, -75.294, 9.566, top + 3.302);
  for (const [i, d] of westLandings.entries()) {
    const y = d.y;
    slab(35.71, 39.304, -80.312, -75.282, y);
    partition(
      35.695,
      d.x - d.width / 2,
      -80.405,
      -80.253,
      y - 0.604,
      y + 3.216,
    );
    partition(d.x + d.width / 2, 39.32, -80.405, -80.253, y - 0.604, y + 3.216);
    partition(
      d.x - d.width / 2,
      d.x + d.width / 2,
      -80.405,
      -80.253,
      y + 2.504,
      y + 3.216,
    );
    partition(
      y === top ? 30.406 : 35.71,
      39.387,
      -80.39,
      -75.288,
      y + 3.27,
      y + 3.369,
    );
    b.box(
      30.59,
      y + 0.461,
      -77.813,
      0.106,
      0.238,
      2.183,
      0xffffff,
      0,
      0,
      0,
      t.lit,
    );
    if (i > 0) {
      const mid = (y + westLandings[i - 1].y) / 2;
      slab(30.39, 32.99, -80.404, -75.383, mid);
      halfStorey(b, mid, (i + 3.5).toFixed(1));
    }
  }

  slab(30.39, 32.99, -80.404, -75.383, lowerTurn);
  slab(35.71, 39.304, -80.312, -75.282, first);
  for (const [l, r] of [
    [35.693, 37.343],
    [38.728, 39.305],
  ])
    partition(l, r, -80.398, -80.252, first, 6.319);
  partition(37.34, 38.744, -80.398, -80.252, 1.248, 2.439);
  partition(37.34, 38.744, -80.398, -80.252, 5.039, 6.311);
  partition(35.685, 39.317, -75.402, -75.271, first, 2.374);
  partition(39.301, 39.443, -80.346, -75.289, first, 2.423);
  b.box(30.595, 3.007, -77.813, 0.103, 0.244, 2.187, 0xffffff, 0, 0, 0, t.lit);
  slab(35.71, 39.304, -80.312, -75.282, second);
  slab(35.71, 39.304, -80.312, -75.282, third);
  slab(35.716, 42.31, -75.282, -72.052, third);
  partition(30.347, 30.517, -80.394, -75.344, first, 9.594);
  partition(30.481, 35.695, -80.462, -80.253, first, 9.554);
  partition(30.481, 35.693, -75.541, -75.324, first, 9.554);

  partition(35.712, 36.676, -75.429, -75.277, 2.442, 6.291);
  partition(38.703, 39.309, -75.429, -75.277, 2.442, 6.291);
  partition(36.676, 38.703, -75.429, -75.277, 5.044, 6.282);
  partition(39.301, 39.448, -80.327, -75.289, 2.411, 9.566);
  partition(35.708, 37.478, -75.385, -75.281, 6.33, 9.594);
  partition(38.819, 42.303, -75.392, -75.281, 6.336, 9.593);
  partition(37.478, 38.819, -75.388, -75.281, 8.843, 9.591);
  partition(35.679, 37.338, -80.435, -80.273, 6.311, 9.556);
  partition(38.729, 39.328, -80.435, -80.273, 6.311, 9.556);
  partition(37.338, 38.729, -80.435, -80.273, 8.852, 9.556);
  for (const [n, s] of [
    [-75.281, -75.035],
    [-72.891, -72.044],
  ])
    partition(42.221, 42.399, n, s, 6.299, 9.584);
  partition(42.22, 42.407, -75.046, -72.88, 8.872, 9.57);
  for (const [y, n, s] of [
    [first, -80.296, -77.84],
    [top, -77.837, -75.404],
  ]) {
    partition(35.566, 35.721, n, s, y, y + 1.061, 0x888278);
    b.box(35.645, y + 1.064, (n + s) / 2, 0.194, 0.059, s - n, dark);
  }
  // Recessed upper landing and lift doors, next to the west lecture room.
  slab(27.104, 30.042, -84.942, -82.029, third);
  slab(27.104, 35.63, -82.029, -80.342, third);
  partition(26.998, 27.174, -85.031, -80.265, 6.025, 9.608);
  partition(27.156, 30.056, -85.129, -84.938, 6.042, 9.619);
  partition(30.032, 35.736, -82.275, -82.029, 6.113, 9.616);
  partition(27.136, 35.687, -80.315, -80.138, 6.212, 9.596);
  partition(27.052, 35.672, -85.095, -80.299, 9.575, 9.719);
  for (const z of [-83.68, -81.698]) {
    b.box(27.194, 7.558, z, 0.127, 2.462, 1.853, 0x373633);
    for (const s of [-1, 1])
      b.box(
        27.264,
        7.535,
        z + s * 0.383,
        0.034,
        2.36,
        0.753,
        0xa49f94,
        0,
        0,
        0,
        t.zinc,
      );
    b.sign(27.265, 8.912, z, 0.501, 0.171, PI / 2, "3", "#24262a");
  }
  // The level number is visible from the half landing when climbing.
  for (const [y, z] of [
    [first, -76.573],
    [second, -76.573],
    [third, -79.132],
    ...westLandings.map((d) => [d.y, -79.132]),
  ]) {
    b.box(39.246, y + 1.566, z, 0.087, 1.083, 0.943, dark);
    b.sign(
      39.197,
      y + 1.569,
      z,
      0.881,
      1.004,
      -PI / 2,
      westLandings.find((d) => d.y === y)?.storey ??
        (y === third ? "3" : y === first ? "1" : "2"),
      "#64324b",
    );
    b.box(
      37.56,
      y + 3.128,
      -77.838,
      0.319,
      0.089,
      2.071,
      0xffffff,
      0,
      0,
      0,
      t.lit,
    );
  }
  b.box(30.595, 6.788, -77.813, 0.103, 0.244, 2.187, 0xffffff, 0, 0, 0, t.lit);
  b.box(31.203, 9.458, -81.232, 2.001, 0.092, 0.29, 0xffffff, 0, 0, 0, t.lit);
  for (const [x, y, z, a, name] of [
    [37.69, 5.309, -75.174, 0, "2068   /   Stairs to MC 3"],
    [37.69, 5.309, -75.536, PI, "MC 2   /   2095     EXIT"],
    [38.14, 9.101, -75.148, 0, "3080   /   Stairs to MC 2 & 4"],
    [38.14, 9.101, -75.44, PI, "QNC   ←       MC 3   →"],
    [38.027, 9.101, -80.485, PI, "3080   /   QNC"],
  ] as [number, number, number, number, string][])
    b.sign(x, y, z, 1.923, 0.296, a, name, "#2a2326");
}
