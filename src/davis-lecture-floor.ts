import type { Walls } from "./motion.ts";
import { rotundaCuts, rotundaLamps } from "./davis-rotunda-floor.ts";

// 01 places 1842E/F and 1841E/F between the barrel-vaulted galleries
// and the lecture blocks. u runs from the projection booth to the board.
// v is positive toward the library on both sides of the building.
export const theatres = [
  { room: "1350", x: 240.668, s: 1, depth: 19.654, porch: 3.264 },
  { room: "1351", x: 191.98, s: -1, depth: 19.588, porch: 3.095 },
];
export const axis = -128.665;
export const floor01 = 0.046;
export const ft = (
  h: (typeof theatres)[number],
  u: number,
  v: number,
): [number, number] => [h.x + h.s * u, axis + v];
export const wing = (u: number) => 12.192 - 0.21 * u;
export const apron = 10.695;
export const upperSide = 1.807;
const doorLines = [4.831, 6.777];
export const lectureDoors = theatres.flatMap((h) =>
  [-1, 1].flatMap((side) =>
    doorLines.map((v, index) => ({
      x: h.x - (h.s * upperSide) / 2,
      z: axis + side * v,
      angle: 0,
      width: upperSide,
      clear: 1.714,
      kind: "theatre",
      name: "DC " + h.room,
      internal: true,
      swing: side,
      entry: index === 1,
    })),
  ),
);

export const lectureCuts = theatres
  .map((h) =>
    [
      [0, -1],
      [h.depth, -1],
      [h.depth, 1],
      [0, 1],
    ].map(([u, side]) => ft(h, u, side * (wing(u) - 0.048))),
  )
  .concat(rotundaCuts as [number, number][][]);

// Counted at 9:22 of the faculty tour. The film establishes the total,
// 250. The exact allocation among the more distant rows is estimated.
export const seats = [11, 11, 10, 10, 10, 10, 10, 10, 10, 9, 9, 8, 7];
const firstStep = 1.85;
const pitch = 0.918;
export const rise = 0.166;
export const stage = floor01 - seats.length * rise;
export const halfAisle = 0.924;
export const rowEnd = (row: number) => halfAisle + 0.756 * seats[row];
// Circular desk fronts meet straight side aisles and the centre nosings.
export function sweep(v: number) {
  const off = Math.max(0, Math.abs(v) - halfAisle);
  return Math.min(off, 8.32) ** 2 * 0.022;
}
export const nosing = (row: number, v: number) =>
  firstStep + row * pitch + sweep(v);
export const tier = (row: number) => floor01 - row * rise;
export function lectureSurface(x: number, z: number) {
  const v = Math.abs(z - axis);
  if (v > 12.192) return;
  const h = theatres[Number(x < 216.235)];
  const u = h.s * (x - h.x);
  if (u < -h.porch || u > h.depth || v > (u < 0 ? apron : wing(u))) return;
  const down = (u - firstStep - sweep(v)) / pitch - 0.5;
  return floor01 - rise * Math.max(0, Math.min(seats.length, down));
}

// The narrow luminous strips run down the pitch of the roof, two
// outboard of the exposed round supply ducts and three between them.
export const ceiling = (u: number) => 5.734 - 0.102 * u;
export const strips = [-7.44, -3.214, 0, 3.214, 7.44];
export const lectureLamps = theatres
  .flatMap((h) => [
    ...strips.flatMap((v) =>
      [2.7, 6.9, 11.1, 15.3].map((u) => [
        h.x + h.s * u,
        ceiling(u) - 0.24,
        axis + v,
      ]),
    ),
    ...[-8.659, -5.796, -3.766, 3.766, 5.796, 8.659].map((v) => [
      h.x - 1.04 * h.s,
      2.754,
      axis + v,
    ]),
  ])
  .concat(rotundaLamps);

export function lectureWalls(walls: Walls) {
  const w = walls.between(stage - 0.7, 2.35);
  for (const h of theatres) {
    const p = (u: number, v: number) => ft(h, u, v);
    const wall = (a: number[], b: number[], r = 0.056, high = true) =>
      w.add(
        p(...(a as [number, number])),
        p(...(b as [number, number])),
        r,
        high,
      );
    const back = -h.porch;
    wall([back, -4.289], [back, 4.276]);
    wall([0, -2.989], [0, 2.989]);
    wall([18.062, -2.08], [18.062, 2.08]);
    for (const side of [-1, 1]) {
      const v = (off: number) => side * off;
      wall([back, v(apron)], [0, v(apron)]);
      wall([0, v(4.792)], [0, v(12.192)]);
      wall([back, v(4.276)], [-upperSide, v(4.276)]);
      wall([-upperSide, v(2.989)], [-upperSide, v(7.718)]);
      wall([0, v(12.192)], [h.depth, v(wing(h.depth))], 0.128);
      wall([18.062, v(2.08)], [16.842, v(8.59)]);
      wall([0, v(8.728)], [1.84, v(11.762)]);
      // Desk backs and writing edges stay low enough for the camera.
      // Keep the centre and both outer aisles connected across the
      // landings. The hinged chairs are part of the fixed banks.
      const f = rowEnd(0);
      for (const [first, last] of [
        [halfAisle, 3.81],
        [3.81, 6.53],
        [6.53, f],
      ])
        wall(
          [nosing(0, first), v(first)],
          [nosing(0, last), v(last)],
          0.047,
          false,
        );
      wall(
        [firstStep, v(halfAisle)],
        [nosing(seats.length, halfAisle), v(halfAisle)],
        0.047,
        false,
      );
      for (let row = 0; row < seats.length; row++) {
        const edge = rowEnd(row);
        const a = nosing(row, edge),
          b = a + pitch;
        wall([a, v(edge)], [b, v(edge)], 0.047, false);
        const next = row === seats.length - 1 ? halfAisle : rowEnd(row + 1);
        if (edge !== next) {
          const mid = row === seats.length - 1 ? (edge + next) / 2 : next;
          wall([b, v(edge)], [nosing(row + 1, mid), v(mid)], 0.047, false);
          if (mid !== next)
            wall(
              [nosing(row + 1, mid), v(mid)],
              [nosing(row + 1, next), v(next)],
              0.047,
              false,
            );
        }
      }
    }
    const [x, z] = p(16.237, -2.012 * h.s);
    w.rect(x, z, 0.761, 2.567, false);
  }
}
