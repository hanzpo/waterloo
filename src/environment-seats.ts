import type { Frame } from "./plan.ts";
import { axes } from "./plan.ts";
import { environmentGrade as grade } from "./environment-grade.ts";

// The five flat-topped trunks form an irregular circle by Laurel Creek.
// The seats and the sawn surfaces share their orientation and elevation.
export const timberCircle = [
  [-158.31, 298.153, -0.446, 2.529],
  [-157.322, 300.977, -1.928, 2.647],
  [-160.017, 302.954, 3.084, 2.737],
  [-162.618, 301.193, 1.843, 2.625],
  [-161.991, 298.413, 0.777, 2.497],
];
export const greenTables = [
  [-153.769, 325.712, 0.315],
  [-156.678, 340.409, -0.263],
  [-157.907, 358.89, 0.219],
];

// Three different campus seats. All the slatted benches in the brick
// forecourt point into the open area in front of 271.
export const gardenBenches: [number, number, number, string][] = [
  [-137.204, 291.141, -1.145, "wood"],
  [-165.884, 328.613, 1.832, "wood"],
  [-15.354, 297.031, -2.419, "violet"],
  [-12.746, 295.647, -2.122, "violet"],
  [-10.567, 294.206, -2.063, "violet"],
  [-25.371, 295.227, 1.958, "violet"],
  [-47.477, 302.317, -3.023, "slab"],
  [-44.416, 298.079, 0.009, "slab"],
  [-41.869, 298.485, -0.176, "slab"],
];

export const greenSeats: {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: string | number;
  approach: (number | undefined)[];
}[] = [];
function place(
  frame: Frame,
  u: number,
  v: number,
  base: number,
  angle: number | string,
  step: number,
  id: string,
) {
  const [x, z] = frame.point(u, v);
  const [a, c] = frame.point(u, step);
  greenSeats.push({
    id: "Environment/" + id,
    x,
    z,
    y: base + 0.454,
    angle,
    approach: [a, c, grade(a, c)],
  });
}
for (const [i, [x, z, a, length]] of timberCircle.entries()) {
  const q = axes(x, z, a);
  for (let j = -2; j <= 2; j++)
    place(
      q,
      (j * length) / 5,
      0,
      grade(x, z)!,
      a,
      0.846,
      "log/" + i + "/" + (j + 2),
    );
}
for (const [i, [x, z, a]] of greenTables.entries()) {
  for (let k = 0; k < 4; k++) {
    const r = a + (Math.PI * k) / 2;
    const q = axes(x, z, r);
    for (const j of [-1, 1])
      place(
        q,
        0.271 * j,
        0.954,
        grade(x, z)!,
        r + Math.PI,
        1.789,
        "table/" + [i, k, j].join("/"),
      );
  }
}
for (const [i, [x, z, a]] of gardenBenches.entries()) {
  const q = axes(x, z, a);
  for (const j of [-1, 0, 1])
    place(
      q,
      0.584 * j,
      0.012,
      grade(x, z)!,
      a,
      0.884,
      "bench/" + [i, j].join("/"),
    );
}
export function environmentSeatNear(x: number, z: number, y: number) {
  if (x > -8 || x < -170 || z < 267 || z > 362) return;
  let best!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: string | number;
      approach: (number | undefined)[];
    },
    r = 0.423 ** 2;
  for (const chair of greenSeats) {
    const [a, b, h] = chair.approach;
    if (Math.abs(h! - y) > 0.285) continue;
    const d = (x - a!) ** 2 + (z - b!) ** 2;
    if (d < r) {
      best = chair;
      r = d;
    }
  }
  return best;
}
