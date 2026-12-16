import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial } from "three";
import { axes } from "./plan.ts";
import { lakeGrade } from "./clv-grade.ts";

// The backs of the north courts look out between two spans of the hydro
// corridor. The centre, foot and peak of each mast come from the point cloud.
// At either end the street tiles return to the flat city datum.
const masts = [
  [-1650.171, -814.345, 39.99],
  [-1401.824, -926.948, 41.94],
  [-1111.821, -1058.259, 38.1],
];
const crossarms = [
  [17.78, 5.21],
  [11.63, 8.25],
  [5.51, 5.21],
];
const square = [
  [0, 0],
  [0, 1],
  [1, 1],
  [1, 0],
];

export function villageLines(b: Build) {
  const steel = new MeshStandardMaterial({
    color: 0x828986,
    side: DoubleSide,
    metalness: 0.25,
    roughness: 0.68,
  });
  const cable = new MeshStandardMaterial({ color: 0x27282a, side: DoubleSide });
  let previous!: number[][];
  for (const [i, [x, z, height]] of masts.entries()) {
    const base = lakeGrade(x, z) ?? 0;
    const peak = base + height;
    const frame = axes(x, z, 0.425);
    function at(u: number, y: number, v: number): [number, number, number] {
      const [X, Z] = frame.point(u, v);
      return [X, y, Z];
    }
    // Thin angle stock on the main legs. A brace between them needs
    // only one strip in the plane of the corresponding tower face.
    function strip(
      a: [number, number, number],
      c: number[],
      du: number,
      dv: number,
    ) {
      const ends = (p: number[]): [number[], number[]] => [
        at(p[0] - du, p[1], p[2] - dv),
        at(p[0] + du, p[1], p[2] + dv),
      ];
      b.face([...ends(a), ...ends(c).reverse()], steel, square);
    }
    function leg(
      a: [number, number, number],
      c: [number, number, number],
      w: number,
    ) {
      strip(a, c, w, 0);
      strip(a, c, 0, w);
    }
    function tie(a: number[], c: number[], w: number) {
      b.face(
        [a, c].flatMap(([u, y, v], j) => {
          const s = j ? -w : w;
          return [at(u, y - s, v), at(u, y + s, v)];
        }),
        steel,
        square,
      );
    }

    const stages = [
      [base + 0.22, 4.42],
      [base + 3.68, 4.09],
      [base + 8.27, 3.32],
      [base + 12.61, 2.61],
      [base + 16.76, 1.98],
      [peak - 20.47, 1.41],
      [peak - 17.78, 1.08],
      [peak - 14.75, 1.08],
      [peak - 11.63, 1.08],
      [peak - 8.51, 1.08],
      [peak - 5.51, 1.08],
      [peak - 2.85, 1.08],
      [peak, 1.08],
    ];
    const corners = ([y, w]: number[]): [
      [number, number, number],
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ] => [
      [-w, y, -w],
      [w, y, -w],
      [w, y, w],
      [-w, y, w],
    ];
    const feet = corners(stages[0]);
    for (const [u, , v] of feet) {
      const [X, Z] = frame.point(u, v);
      const floor = lakeGrade(X, Z) ?? 0;
      b.box(
        X,
        (floor + base) * 0.5 + 0.078,
        Z,
        0.832,
        base - floor + 0.813,
        0.832,
        0x9b9892,
        frame.angle,
      );
      b.walls
        .between(floor - 0.64, base + 1.64)
        .add([X, Z], [X, Z], 0.455, true);
    }
    for (let j = 1; j < stages.length; j++) {
      const below = corners(stages[j - 1]),
        above = corners(stages[j]);
      for (let k = 0; k < 4; k++) {
        const next = (k + 1) % 4;
        leg(below[k], above[k], j < 6 ? 0.083 : 0.069);
        tie(above[k], above[next], 0.054);
        const d = k % 2 ? 0 : 0.052;
        strip(below[k], above[next], d, 0.052 - d);
        strip(below[next], above[k], d, 0.052 - d);
      }
    }
    const contacts: number[][] = [];
    for (const [drop, span] of crossarms) {
      const y = peak - drop;
      for (const s of [-1, 1]) {
        for (const rail of [-1, 1]) {
          const foot = [rail * 1.08, y, s * 1.08],
            end = [rail * 0.38, y, s * (span + 0.58)];
          tie(foot, end, 0.079);
          const point = (
            fraction: number,
            h: number,
          ): [number, number, number] => [
            rail * (1.08 - 0.7 * fraction),
            y + h * 2.25 * (1 - fraction),
            s * (1.08 + (span - 0.5) * fraction),
          ];
          strip(point(0, 1), end, 0, 0.088);
          for (let k = 0; k < 3; k++) {
            strip(point(k / 3, 0), point((k + 1) / 3, 1), 0, 0.061);
            if (k < 2) strip(point((k + 1) / 3, 0), point(k / 3, 1), 0, 0.056);
          }
        }
        tie([-0.45, y, s * span], [0.45, y, s * span], 0.066);
        const [X, Z] = frame.point(0, s * span);
        b.pole(X, y - 1.43, Z, 0.154, 2.86, 0x485250);
        for (let j = 0; j < 7; j++)
          b.box(
            X,
            y - 0.339 - 0.353 * j,
            Z,
            0.273,
            0.115,
            0.273,
            0x384b4a,
            frame.angle,
          );
        contacts.push([X, y - 2.86, Z]);
      }
    }
    if (previous) {
      const sag = i === 1 ? 4.164 : 5.532;
      for (const [index, end] of contacts.entries()) {
        const start = previous[index];
        let last!: number[][];
        for (let j = 0; j <= 14; j++) {
          const k = j / 14;
          const X = start[0] + k * (end[0] - start[0]);
          const Y = start[1] + k * (end[1] - start[1]) - 4 * sag * k * (1 - k);
          const Z = start[2] + k * (end[2] - start[2]);
          const pair = [
            [X, Y, Z],
            [X + 0.019, Y + 0.041, Z + 0.037],
          ];
          if (last) b.face([...last, pair[1], pair[0]], cable, square);
          last = pair;
        }
      }
    }
    previous = contacts;
  }
}
