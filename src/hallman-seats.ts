import { hallmanLevels, hFrame } from "./hallman-floor.ts";
const [one, two, three] = hallmanLevels;
const { PI } = Math;
const E = PI / 2,
  W = -E,
  N = PI,
  S = 0;
export const hallmanSeats: {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach: number[];
}[] = [];
export const northTables: {
    room: number | number[][];
    x: number;
    y: number | number[][];
    z: number;
    w: number;
    d: number;
    a: number;
  }[] = [],
  northChairs: {
    id: string;
    room: number | number[][];
    x: number;
    z: number;
    y: number;
    angle: number;
  }[] = [];
function seat(
  room: number | number[][],
  u: number,
  v: number,
  h: number,
  a: number,
  approach?: number[],
) {
  const id = "LHN/" + room + "/" + northChairs.length;
  northChairs.push({ id, room, x: u, z: v, y: h + 0.457, angle: a });
  if (!approach) return;
  const [x, z] = hFrame.point(u, v);
  hallmanSeats.push({
    id,
    x,
    z,
    y: h + 0.457,
    angle: a + hFrame.angle,
    approach: [...hFrame.point(...(approach as [number])), h],
  });
}
function table(
  room: number | number[][],
  x: number,
  y: number | number[][],
  z: number,
  w: number,
  d: number,
  a: number,
) {
  northTables.push({ room, x, y, z, w, d, a });
}
for (const [room, y, west, east, ends] of [
  [
    1703,
    one,
    -48.319,
    [
      [-49.965, 1.492],
      [-46.781, 1.62],
      [-45.161, 1.62],
    ],
    -43.541,
  ],
  [
    2703,
    two,
    -48.436,
    [
      [-50.12, 1.68],
      [-48.44, 1.68],
      [-44.694, 1.392],
      [-43.302, 1.392],
    ],
    -41.91,
  ],
] satisfies [number, number, number, number[][], number][]) {
  // The side access to each seminar cuts the east leg of the U.
  const dt = (ends - west) / east.length;
  for (const side of [-1, 1]) {
    const x = 16.012 + side * 1.335;
    for (let i = 0; i < east.length; i++) {
      const [a, w] = side === 1 ? east[i] : [west + i * dt, dt];
      table(room, x, y, a + w / 2, w - 0.047, 0.652, E);
      for (let j = 0; j < 3; j++) {
        const z = a + ((j + 0.5) * w) / 3;
        seat(
          room,
          x + side * 0.637,
          z,
          y,
          side === 1 ? W : E,
          (j === 1 ? [x + side * 1.183, z] : null)!,
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = 16.012 + side * 0.901;
    table(room, x, y, ends + 0.332, 1.794, 0.639, S);
    for (const d of [-0.566, 0, 0.566]) seat(room, x + d, ends + 1.006, y, N);
  }
}
for (const side of [-1, 1]) {
  for (const end of [-1, 1])
    table(
      1701,
      21.853 + end * 0.817,
      one,
      -41.558 + side * 0.337,
      1.621,
      0.664,
      S,
    );
  for (let i = 0; i < 4; i++) {
    const u = 20.576 + i * 0.849;
    seat(
      1701,
      u,
      -41.558 + side * 1.136,
      one,
      side === 1 ? N : S,
      (side < 0 && i < 3 ? [u, -43.265] : null)!,
    );
  }
  seat(1701, 21.853 + side * 2.039, -41.558, one, side > 0 ? W : E);
}
table(3725, -11.274, three, -54.172, 2.144, 0.99, E);
for (const side of [-1, 1])
  for (let j = 0; j < 3; j++) {
    const v = -54.883 + j * 0.683;
    seat(
      3725,
      -11.274 + side * 0.774,
      v,
      three,
      side > 0 ? W : E,
      (j === 1 ? [-11.27 + side * 1.293, v] : null)!,
    );
  }
