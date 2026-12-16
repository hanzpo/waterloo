import { pasLevels, N, A } from "./pas-plan.ts";
export interface PasSeat {
  approach: number[];
  room: number;
  x: number;
  z: number;
  angle: number;
  floor: number;
  y: number;
  style: string;
  id: string;
}
export const pasChairs: {
    room: number;
    x: number;
    z: number;
    angle: number;
    floor: number;
    y: number;
    style: string;
    id: string;
  }[] = [],
  pasTables: {
    room: number;
    x: number;
    z: number;
    angle: number;
    width: number;
    depth: number;
    style: string;
    floor: number;
  }[] = [],
  pasSeats: PasSeat[] = [];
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
const y = (room: number) => pasLevels[Math.floor(room / 1000) - 1];
function chair(
  room: number,
  x: number,
  z: number,
  angle: number,
  style: string,
  standing?: number[] | undefined,
) {
  const floor = y(room);
  const seat = {
    room,
    x,
    z,
    angle,
    floor,
    y: floor + 0.455,
    style,
    id: "PAS/" + room + "/" + pasChairs.length,
  };
  pasChairs.push(seat);
  if (standing) pasSeats.push({ ...seat, approach: [...standing, floor] });
}
function table(
  room: number,
  x: number,
  z: number,
  angle: number,
  width: number,
  depth: number,
  style: string,
) {
  pasTables.push({ room, x, z, angle, width, depth, style, floor: y(room) });
}
function row(
  room: number,
  x: number,
  z: number,
  angle: number,
  n: number,
  pitch: number,
  style = "seminar",
  side = 0,
) {
  const w = n * pitch - 0.029;
  const wide = style === "desktop",
    tight = style === "lecture";
  if (!tight)
    table(
      room,
      ...at(x, z, angle, 0, wide ? 0.642 : 0.548),
      angle,
      w,
      wide ? 0.713 : 0.536,
      style,
    );
  for (let i = 0; i < n; i++) {
    const u = pitch * (i - (n - 1) / 2);
    const k = i === 0 && side < 0 ? -1 : i === n - 1 && side > 0 ? 1 : 0;
    chair(
      room,
      ...at(x, z, angle, u, 0),
      angle,
      style,
      k ? at(x, z, angle, k * (w * 0.5 + 0.484), 0) : undefined,
    );
  }
}
// The two renovated rooms use mobile six-place pods around the columns.
for (const [room, n] of [
  [1229, 426.571],
  [1241, 451.984],
]) {
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) {
      const X = -48.971 + side * 2.518,
        Z = n + 3.749 * i;
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + 0.089 * (i - 1);
        chair(
          room,
          ...at(X, Z, a, 0, -1.322),
          a,
          "mobile",
          k === 1 && side < 0 ? at(X, Z, a, 0, -1.94) : undefined,
        );
      }
      table(room, X, Z, 0, 1.918, 1.789, "pod");
    }
}
for (let i = 0; i < 6; i++)
  row(1237, -49.166, 439.828 + i * 1.531, N, 7, 1.121, "desktop", -1);
for (let i = 0; i < 3; i++)
  row(1098, -66.212, 466.908 + i * 1.901, N, 4, 0.928, "desktop");
for (let i = 0; i < 3; i++)
  row(1099, -72.179, 466.909 + i * 1.83, N, 4, 0.914, "desktop");
// 2083 faces the long diagonal board wall. Leave a break up the centre.
export const lectureAxis = (3 * Math.PI) / 4;
for (let i = 0; i < 9; i++) {
  const angle = lectureAxis;
  for (const s of [-1, 1])
    row(
      2083,
      ...at(-66.715, 446.582, angle, s * 2.577, 3.643 - i * 0.895),
      angle,
      7,
      0.609,
      "lecture",
      -s,
    );
}
function meeting(
  room: number,
  x: number,
  z: number,
  a: number,
  count: number,
  len: number,
) {
  table(room, x, z, a, len, 1.352, "board");
  for (let i = 0; i < count; i++) {
    const s = i % 2 ? -1 : 1;
    const u = len * ((Math.floor(i / 2) + 0.5) / Math.ceil(count / 2) - 0.5);
    chair(room, ...at(x, z, a, u, -s * 1.095), s === 1 ? a : a + N, "board");
  }
}
meeting(2084, -78.984, 445.313, A * 0.5, 15, 5.296);
meeting(2085, -75.835, 448.924, A * 0.5, 15, 5.182);
for (let i = 0; i < 5; i++)
  row(2086, -66.318, 455.57 + i * 1.168, N, 6, 0.924, "seminar", 1);
meeting(2438, -58.631, 368.44, 0, 20, 6.357);
for (let i = 0; i < 10; i++)
  for (const s of [-1, 1])
    chair(
      2438,
      -61.668 + i * 0.667,
      368.44 + 2.286 * s,
      s > 0 ? N : 0,
      "board",
    );
meeting(2464, -58.56, 409.981, 0, 16, 5.341);
meeting(3012, -88.564, 448.385, 0, 12, 3.609);
for (let i = 0; i < 5; i++)
  row(
    3026,
    ...at(-81.776, 461.084, A * 0.5, 0, 1.878 - i * 1.438),
    A * 0.5,
    6,
    0.616,
  );
meeting(4032, -79.499, 462.683, -A * 0.5, 22, 6.688);
export function pasSeatNear(x: number, z: number, h: number) {
  if (x < -94 || x > -34 || z < 365 || z > 481) return;
  let best = 0.501 ** 2,
    chair: PasSeat | undefined;
  for (const s of pasSeats) {
    const [u, v, y] = s.approach;
    if (Math.abs(h - y) > 0.231) continue;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < best) {
      best = d;
      chair = s;
    }
  }
  return chair;
}
