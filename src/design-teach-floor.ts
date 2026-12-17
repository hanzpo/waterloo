import type { StudyTable } from "./engineering-study-floor.ts";
import type { Walls } from "./motion.ts";
import { roomFrame } from "./engineering-axes.ts";
import { place, furnitureWalls } from "./engineering-study-floor.ts";

// Third floor on the E5 Facilities sheet. The short side of the lift core
// is the datum. +x goes to E3 and +z to the west window.
export const mme = roomFrame(337, 793, "E5", 3);
const leaf = (id: number, x: number, z: number, w: number, hinged = false) =>
  mme.door("E5 " + id, x, z, 0, w, {
    mme: true,
    single: hinged,
    hinge: 1,
    swing: z < 2 ? -1 : 1,
  });
export const mmeDoors = [
  leaf(3102, 6.221, 0.918, 1.044, true),
  leaf(3102, 9.438, 16.489, 2.062),
  leaf(3101, 14.856, 0.918, 1.036, true),
  leaf(3101, 20.246, 17.408, 2.056),
  leaf(3052, -24.796, 1.019, 1.99),
];
const turn = Math.PI / 2;
export const mmeSeats = [];
export const teachingRooms: {
  id: number;
  facing: number;
  front: number;
  beam?: number;
  podium: number[];
  tables: Omit<StudyTable, "finish">[];
  rows: number[][];
}[] = [
  {
    id: 3101,
    facing: 1,
    front: 21.177,
    beam: 15.637,
    podium: [19.819, 15.33],
    tables: [],
    // The first row steps back at the lectern and the fourth ends before
    // the pier. Room 3101 is the smaller half of the pair.
    rows: [
      [19.144, 9, 7],
      [17.962, 10, 10],
      [16.78, 10, 10],
      [15.598, 10, 8],
      [14.416, 10, 10],
      [13.234, 10, 10],
    ],
  },
  {
    id: 3102,
    facing: -1,
    front: 0.23,
    beam: 7.015,
    podium: [1.598, 2.168],
    tables: [],
    rows: [
      [2.57, 10, 10],
      [3.752, 10, 10],
      [4.934, 10, 10],
      [6.116, 10, 10],
      [7.298, 10, 8],
      [8.48, 10, 10],
    ],
  },
  {
    id: 3052,
    facing: 1,
    front: -17.586,
    podium: [-18.996, 6.217],
    tables: [],
    rows: [
      [-19.987, 3, 2],
      [-21.246, 3, 2],
      [-22.505, 3, 2],
      [-23.764, 3, 2],
    ],
  },
];
// Long tops are wheeled into runs. Each run shares one continuous collision
// edge, but keeps individual tabletops, caster frames and chair positions.
for (const room of teachingRooms) {
  const { id, facing, rows, tables } = room;
  for (const [i, [x, left, right]] of rows.entries()) {
    const seminar = id === 3052;
    const pitch = seminar ? 0.677 : 0.608;
    const aisle = seminar ? [3.349, 4.557] : [8.096, 9.238];
    for (const side of [-1, 1]) {
      const count = side < 0 ? left : right;
      const edge = aisle[side < 0 ? 0 : 1],
        w = count * pitch;
      const z = edge + (side * w) / 2,
        chairs: { x: number; z: number; yaw: number }[] = [];
      for (let j = 0; j < count; j++) {
        const sx = x - facing * 0.493,
          sz = edge + side * pitch * (j + 0.5);
        const end = j === 0 ? -side : j === count - 1 ? side : 0;
        const approach =
          seminar && i === 3 && side === -1 && j === 2
            ? [-24.95, 1.713]
            : end
              ? [sx, sz + end * 0.757]
              : undefined;
        chairs.push(
          place(
            mme,
            mmeSeats,
            ["E5", id, i, side, j].join("/"),
            sx,
            sz,
            turn * facing,
            approach,
          ),
        );
      }
      tables.push({
        x,
        z,
        w,
        d: 0.472,
        turned: true,
        chairs,
      });
    }
  }
}

export const studyBay = {
  tables: [] as Omit<StudyTable, "finish">[],
};
for (const [x, start] of [
  [-8.436, 19.834],
  [-5.915, 20.437],
  [-3.406, 20.437],
]) {
  const end = 22.02,
    chairs: { x: number; z: number; yaw: number }[] = [];
  for (const side of [-1, 1]) {
    const sx = x + side * 0.853;
    for (const z of [20.856, 21.594]) {
      const approach =
        z < 21 ? [sx + (start < 20 ? side * 0.32 : 0), z - 0.764] : undefined;
      chairs.push(
        place(
          mme,
          mmeSeats,
          ["E5", "3812A", studyBay.tables.length, side, z].join("/"),
          sx,
          z,
          -turn * side,
          approach,
        ),
      );
    }
  }
  studyBay.tables.push({
    x,
    z: (start + end) / 2,
    w: end - start,
    d: 1.192,
    turned: true,
    chairs,
  });
}
// 3812. The wood runs at the west glass break around the columns.
// The last return leaves the narrow window beside the bridge clear.
export const galleryBenches = [
  [-1.317, 2.021, 5],
  [2.565, 6.481, 6],
  [7.63, 11.082, 5],
  [11.503, 15.035, 5],
  [16.168, 18.276, 3],
  [18.618, 20.929, 3],
];
for (const [i, [a, b, n]] of galleryBenches.entries()) {
  for (let j = 0; j < n; j++) {
    const x = a + ((b - a) * (j + 0.5)) / n;
    place(mme, mmeSeats, "E5/3812/" + i + "/" + j, x, 22.006, Math.PI, [
      x,
      21.194,
    ]);
  }
}
for (const x of [17.216, 17.89])
  place(mme, mmeSeats, "E5/3812/sofa/" + x, x, 17.988, 0, [x, 18.823]);

export function mmeWalls(layer: Walls) {
  const line = (a: number[], b: number[], r = 0.073, tall = true) =>
    layer.add(
      mme.at(...(a as [number, number])),
      mme.at(...(b as [number, number])),
      r,
      tall,
    );
  function run(...p: number[]) {
    for (let i = 2; i < p.length; i += 2)
      line([p[i - 2], p[i - 1]], [p[i], p[i + 1]]);
  }
  run(-26.035, 0.077, -25.87, 0.077, -25.87, 1.019, -25.791, 1.019);
  run(
    -23.801,
    1.019,
    -23.77,
    1.019,
    -23.77,
    0.077,
    -17.528,
    0.077,
    -17.528,
    7.643,
    -21.668,
    7.643,
    -21.668,
    7.024,
    -26.035,
    7.024,
    -26.035,
    0.077,
  );
  line([-21.374, 7.33], [-19.983, 7.33], 0.286, false);
  run(
    0,
    15.26,
    0.157,
    15.26,
    0.157,
    0.078,
    5.013,
    0.078,
    5.013,
    0.918,
    5.699,
    0.918,
  );
  run(
    6.743,
    0.918,
    7.31,
    0.918,
    7.31,
    1.138,
    10.621,
    1.138,
    10.621,
    0.078,
    13.689,
    0.078,
    13.689,
    0.918,
    14.338,
    0.918,
  );
  run(7.31, 0.918, 7.31, 0.078, 10.621, 0.078);
  run(15.374, 0.918, 15.396, 0.918, 15.396, -2.192);
  run(15.396, 0.918, 21.177, 0.918, 21.177, 17.408, 21.274, 17.408);
  run(19.218, 17.408, 11.335, 17.408, 11.335, 16.489, 10.469, 16.489);
  run(21.274, 17.408, 22.152, 17.408);
  run(11.331, 0.078, 11.331, 16.489);
  run(0.157, 15.26, 0.157, 17.408, 8.438, 17.408, 8.438, 16.489);
  const pier = (x: number, z: number) => line([x, z], [x, z], 0.357);
  pier(-25.995, 0.327);
  pier(7.015, 0.327);
  for (const x of [7.015, 15.637]) pier(x, 15.008);
  for (const x of [-1.903, 7.015, 15.637, 21.481]) pier(x, 22.006);
  for (const {
    podium: [x, z],
    id,
  } of teachingRooms) {
    const r = id === 3052 ? 0.33 : 0.529;
    line([x, z - r], [x, z + r], 0.351, false);
  }
  for (const [a, b] of galleryBenches)
    line([a + 0.193, 22.006], [b - 0.193, 22.006], 0.267, false);
  line([17.05, 17.913], [18.061, 17.913], 0.377, false);
  furnitureWalls(line, [...teachingRooms, studyBay]);
}
export function mmeLabel(u: number, v: number) {
  const [x, z] = mme.local(u, v);
  if (
    x >= -26.035 &&
    x < -17.528 &&
    z > (x < -23.77 ? 1.019 : 0.077) &&
    z < (x < -21.668 ? 7.024 : 7.643)
  )
    return "E5 · 3052";
  if (
    x > 0.157 &&
    x < 11.331 &&
    z > (x < 5.013 ? 0.078 : x < 7.31 ? 0.918 : x < 10.621 ? 1.138 : 0.078) &&
    z < (x > 8.438 ? 16.489 : 17.408)
  )
    return "E5 · 3102";
  if (
    x > 11.331 &&
    x < 21.177 &&
    z > (x > 13.689 ? 0.918 : 0.078) &&
    z < 17.408
  )
    return "E5 · 3101";
  if (x > -10.311 && x < -2.086 && z > 19.508) return "E5 · 3812A Study";
  if (x > -2.086 && z > 17.41) return "E5 · 3812 · E3 bridge approach";
  return undefined;
}
