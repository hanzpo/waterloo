import type { AisleSeat } from "./types.ts";
import { theatreChairs, first, second, third } from "./modern-theatre-floor.ts";
const modernSeats = theatreChairs.filter(
  (k) => k.approach && k.usable,
) as AisleSeat[];
export const mlChairs: {
    x: number;
    z: number;
    floor: number;
    y: number;
    id: string;
    room: number;
    angle: number;
    style: string;
  }[] = [],
  mlTables: {
    x: number;
    z: number;
    floor: number;
    room: number;
    angle: number;
    style: string;
    width: number;
    depth: number;
  }[] = [];
const N = Math.PI,
  E = N / 2,
  W = -E,
  S = 0;
const at = (
  x: number,
  z: number,
  a: number,
  u: number,
  v: number,
): [number, number] => [
  x + u * Math.cos(a) + v * Math.sin(a),
  z - u * Math.sin(a) + v * Math.cos(a),
];
function sit(
  room: number,
  x: number,
  z: number,
  angle: number,
  style: string,
  standing: number[] | undefined,
) {
  const floor = room >= 300 ? third : room >= 200 ? second : first;
  const seat = {
    x,
    z,
    floor,
    y: floor + 0.459,
    id: "ML/" + room + "/" + mlChairs.length,
    room,
    angle,
    style,
  };
  mlChairs.push(seat);
  if (standing)
    modernSeats.push({
      ...seat,
      approach: [...standing, floor],
    });
}
function row(
  room: number,
  x: number,
  z: number,
  n: number,
  pitch: number,
  angle: number,
  style: string,
  ends = "+-",
) {
  const width = n * pitch - 0.026;
  const [u, v] = at(x, z, angle, 0, style === "desktop" ? 0.647 : 0.576);
  mlTables.push({
    x: u,
    z: v,
    floor: room < 200 ? first : second,
    room,
    angle,
    style,
    width,
    depth: style === "desktop" ? 0.718 : 0.577,
  });
  for (let i = 0; i < n; i++) {
    const p = pitch * (i - (n - 1) * 0.5),
      side =
        i === 0 && ends.includes("-")
          ? -1
          : i === n - 1 && ends.includes("+")
            ? 1
            : 0;
    sit(
      room,
      ...at(x, z, angle, p, 0),
      angle,
      style,
      (side ? at(x, z, angle, p + side * (pitch / 2 + 0.53), 0) : undefined)!,
    );
  }
}
// 109 looks toward the north board, where the entry is to the left.
// 113 faces its blue teaching wall at the opposite end of the first floor.
for (const z of [256.901, 258.342, 259.781, 261.221])
  row(109, -0.813, z, 4, 1.011, N, "laptop");
for (const z of [231.945, 233.467, 234.988, 236.508, 238.03])
  row(113, -0.897, z, 5, 0.878, N, "desktop");
for (const z of [229.495, 231.386, 233.28, 235.177, 237.073])
  row(117, -10.617, z, 5, 0.931, N, "digital");
row(101, -10.242, 248.617, 2, 0.91, N, "desktop");
function seminar(room: number, x: number, z: number, n: number, width: number) {
  const floor = room >= 300 ? third : room >= 200 ? second : first;
  mlTables.push({
    room,
    x,
    z,
    floor,
    width,
    depth: 1.395,
    style: "board",
    angle: W,
  });
  for (const side of [-1, 1])
    for (let i = 0; i < n; i++) {
      const v = z + ((i - (n - 1) * 0.5) * width) / n;
      sit(room, x + side * 1.014, v, -side * E, "board", [x + side * 1.754, v]);
    }
}
seminar(242, -5.887, 253.904, 6, 5.04);
seminar(245, -4.062, 263.003, 7, 5.726);
seminar(246, -5.888, 234.705, 8, 6.333);
seminar(349, -5.614, 254.66, 8, 6.781);
seminar(354, -5.868, 235.22, 6, 4.92);
for (const z of [266.151, 269.463]) {
  for (const x of [-2.669, 0.24]) {
    mlTables.push({
      x,
      z,
      room: 108,
      floor: first,
      width: 1.429,
      depth: 0.798,
      style: "diner",
      angle: 0,
    });
    for (const side of [-1, 1])
      for (const i of [-1, 1])
        sit(108, x + i * 0.373, z + side * 0.676, side < 0 ? S : N, "diner", [
          x + i * 1.184,
          z + side * 0.712,
        ]);
  }
}
export function modernSeatNear(x: number, z: number, y: number) {
  if (x < -57 || x > 3.86 || z < 214 || z > 274.011) return;
  let seat: AisleSeat | undefined,
    best = 0.526 ** 2;
  for (const s of modernSeats) {
    const [u, v, h] = s.approach;
    if (Math.abs(h - y) > 0.325) continue;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < best) {
      best = d;
      seat = s;
    }
  }
  return seat;
}
