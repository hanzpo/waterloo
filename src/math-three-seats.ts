import { G, L, U, H, N, S, E, hallHeight, hallZ } from "./math-three-plan.ts";
export interface M3Seat {
  approach: number[];
  room: number;
  x: number;
  z: number;
  angle: number;
  y: number;
  floor: number;
  style: string;
  id: string;
}
export const m3Seats: M3Seat[] = [],
  m3Desks: {
    room: number;
    x: number;
    z: number;
    a: number;
    y: string | number;
    width: number;
    style: string;
    depth: number;
  }[] = [],
  m3Chairs: {
    room: number;
    x: number;
    z: number;
    angle: number;
    y: number;
    floor: number;
    style: string;
    id: string;
  }[] = [];
export const offset = (
  x: number,
  z: number,
  a: number,
  u: number,
  v = 0,
): [number, number] => [
  x + u * Math.cos(a) + v * Math.sin(a),
  z - u * Math.sin(a) + v * Math.cos(a),
];
function row(
  room: number,
  x: number,
  z: number,
  a: number,
  n: number,
  pitch: number,
  y: number,
  style: string,
) {
  const distance = style === "computer" ? 0.652 : 0.55;
  const h = (x: number, z: number) => (room === 1006 ? hallHeight(x, z) : y);
  const [u, v] = offset(x, z, a, 0, distance),
    width = n * pitch - 0.023;
  m3Desks.push({
    room,
    x: u,
    z: v,
    a,
    y: h(u, v),
    width,
    style,
    depth: style === "computer" ? 0.732 : 0.548,
  });
  for (let k = 0; k < n; k++) {
    const [X, Z] = offset(x, z, a, (k - (n - 1) / 2) * pitch);
    const floor = h(X, Z),
      seat = {
        room,
        x: X,
        z: Z,
        angle: a,
        y: floor + 0.463,
        floor,
        style,
        id: "M3/" + room + "/" + m3Chairs.length,
      };
    m3Chairs.push(seat);
    if (k === 0 || k === n - 1) {
      const [A, B] = offset(x, z, a, (k === 0 ? -1 : 1) * (width / 2 + 0.482));
      m3Seats.push({
        ...seat,
        approach: [A, B, h(A, B)],
      });
    }
  }
}
// M3 1006. Two blocks of fixed swivel chairs. Each break between the
// straight and splayed desks leaves a clear downhill aisle.
const axes = [
  104.271, 105.516, 106.761, 108.005, 109.25, 110.507, 113.06, 114.304, 115.549,
  116.806,
];
for (const [i, x] of axes.entries()) {
  const n = [24, 24, 22, 22, 22, 20, 20, 20, 18, 18][i];
  const m = [8, 8, 9, 9, 10, 10, 9, 9, 9, 10][i];
  const w = [
    8.944, 8.57, 8.204, 7.836, 7.468, 7.101, 7.226, 6.858, 6.49, 6.108,
  ][i];
  row(1006, x - 0.413, hallZ, E, n, (2 * w - 0.122) / n, G, "fixed");
  for (let side of [-1, 1]) {
    const a = E + side * Math.atan(0.365),
      span = Math.min((15.237 - w - 1.154) * Math.hypot(1, 0.365), m * 0.721);
    const [X, Z] = offset(
      x,
      hallZ - side * w,
      a,
      side * (1.271 + span / 2),
      -0.424,
    );
    row(1006, X, Z, a, m, span / m, G, "fixed");
  }
}
// Conference rooms and the Commons. One orientation for both the seats
// and their interaction anchors.
function meeting(
  room: number,
  x: number,
  z: number,
  a: number,
  y: number,
  n: number,
  spacing = 0.765,
) {
  const w = spacing * n;
  m3Desks.push({ x, z, y, a, width: w, depth: 1.283, room, style: "meeting" });
  for (const side of [-1, 1])
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * spacing;
      const [X, Z] = offset(x, z, a, u, side * 0.975);
      const seat = {
        room,
        x: X,
        z: Z,
        angle: side > 0 ? a + N : a,
        y: y + 0.456,
        floor: y,
        style: "meeting",
        id: "M3/" + room + "/" + m3Chairs.length,
      };
      m3Chairs.push(seat);
      const [A, B] = offset(x, z, a, u, side * 1.644);
      m3Seats.push({ ...seat, approach: [A, B, y] });
    }
}
for (const [room, x, z, a, y, n] of [
  [1008, 92.18, -240.948, 0, G, 7],
  [2103, 109.853, -208.715, 0, L, 6],
  [3001, 92.117, -199.068, 0, U, 8],
  [3103, 103.989, -211.661, E, U, 7],
  [3127, 112.987, -218.818, E, U, 11],
  [4001, 92.041, -199.088, 0, H, 7],
  [4107, 103.393, -212.258, 0, H, 6],
  [4206, 103.11, -233.755, 0, H, 5],
])
  meeting(room, x, z, a, y, n);
for (const [room, x, z, y, n] of [
  [2134, 103.921, -232.528, L, 3],
  [2127, 113.045, -232.453, L, 3],
  [2101, 103.928, -223.395, L, 3],
  [2123, 113.027, -223.481, L, 3],
  [2102, 104.047, -215.117, L, 2],
  [2119, 111.315, -215.289, L, 2],
  [3101, 103.947, -232.783, U, 3],
  [3133, 113.036, -231.224, U, 4],
  [3102, 103.963, -221.557, U, 3],
]) {
  for (let j = 0; j < n; j++)
    row(
      room,
      x,
      z + (j - (n - 1) / 2) * 1.731 + 0.381,
      N,
      room === 2119 ? 4 : 6,
      0.857,
      y,
      "computer",
    );
}
for (const [room, x, z, y] of [
  [1001, 100.947, -198.73, G],
  [1002, 104.407, -198.73, G],
  [1003, 107.917, -198.73, G],
  [1004, 111.019, -198.73, G],
  [2112, 115.781, -205.151, L],
  [2117, 115.776, -213.358, L],
  ["2103A", 111.925, -204.677, L],
  ["2103B", 107.259, -204.677, L],
  [3121, 112.049, -209.466, U],
  [4209, 113.842, -235.325, H],
] satisfies [number | string, number, number, number][]) {
  row(room as number, x, z, S, 2, 0.721, y, "computer");
}
export function m3SeatNear(x: number, z: number, h: number) {
  if (x < 80 || x > 126.64 || z < -243.3 || z > -196.645) return;
  let best = 0.491 ** 2,
    chair: M3Seat | undefined;
  for (const s of m3Seats) {
    const [u, v, y] = s.approach;
    if (Math.abs(h - y) > 0.221) continue;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < best) {
      best = d;
      chair = s;
    }
  }
  return chair;
}
