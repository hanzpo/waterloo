import type { Frame } from "./plan.ts";
import type { Point } from "./types.ts";
import { ev3Floors } from "./environment-three-plan.ts";
import { axes } from "./plan.ts";

// 1408 has a shallow fan. The outer swivel positions move 630 mm back
// from the tangent through the middle of each run. The plans also mark
// three clear places at each end of the south stair in lieu of fixed pans.
const [g, , t, f] = ev3Floors;
const arc = [
  [0.629, -4.853],
  [0.462, -4.179],
  [0.327, -3.494],
  [0.208, -2.797],
  [0.116, -2.103],
  [0.051, -1.402],
  [0.013, -0.706],
  [0, 0],
  [0.013, 0.703],
  [0.051, 1.404],
  [0.116, 2.109],
  [0.208, 2.807],
  [0.327, 3.49],
  [0.462, 4.176],
  [0.629, 4.854],
];
export const pitches = [
  -84.109, -82.953, -81.797, -80.642, -79.487, -78.331, -77.176, -76.021,
  -74.865, -73.709,
];
export const rise = 0.114;
export function atDesk(row: number, column: number): [number, number] {
  const [dx, dz] = arc[column];
  return [pitches[row] + dx, 290.947 + dz];
}
export function lectureHeight(x: number, z: number) {
  if (x < -85.54 || x > -69.712 || z < 284.368 || z > 297.083) return g;
  const v = z - 290.947;
  return (
    g +
    rise *
      Math.min(
        9,
        Math.max(0, Math.floor((x + 84.88 - 0.02668 * v * v) / 1.1555)),
      )
  );
}
const seats: any[] = [];
export interface Entry {
  id: string;
  x: number;
  z: number;
  angle: number;
  y: number;
  approach?: number[];
}

function seat(
  id: string,
  x: number,
  z: number,
  y: number,
  angle: number,
  approach?: number[] | Point,
) {
  const s: Entry = { id: "EV3/" + id, x, z, angle, y: y + 0.465 };
  if (approach) s.approach = [...approach, y];
  seats.push(s);
  return s;
}
export const hallRows = pitches.map((x, i) => {
  const n = i === 0 || i === 9 ? 12 : 15;
  const y = g + i * rise;
  const chairs: {
    id: string;
    x: number;
    z: number;
    angle: number;
    y: number;
  }[] = [];
  for (let j = 0; j < n; j++) {
    const [a, z] = atDesk(i, j);
    const yaw = -Math.PI / 2 + Math.atan((z - 290.947) * 0.05336);
    let approach!: number[];
    if (j === 0) approach = [a + 0.059, 285.347];
    if (j === n - 1 && n === 15) approach = [a + 0.207, 296.532];
    chairs.push(seat("1408/" + i + "/" + j, a, z, y, yaw, approach));
  }
  return { i, x, y, chairs };
});
// Desks run across the short teaching bays at 3406 and 3408, then turn
// ninety degrees in the full-depth rooms around the east stair.
export interface Seminar {
  id: number;
  y: number;
  frame: Frame;
  depth: number;
  rows: number[];
  left: number[];
  right: number[];
  pitch: number;
  tables?: any;
}

export const seminars = [
  {
    id: 3406,
    y: t,
    frame: axes(-82.022, 290.927, Math.PI),
    depth: 6.35,
    rows: [1.38, 2.448, 3.519, 4.584],
    left: [3, 3, 3, 3],
    right: [4, 4, 3, 3],
    pitch: 0.691,
  } as Seminar,
  {
    id: 3408,
    y: t,
    frame: axes(-82.039, 291.169, 0),
    depth: 6.461,
    rows: [1.39, 2.445, 3.488, 4.56],
    left: [3, 3, 3, 3],
    right: [4, 4, 4, 3],
    pitch: 0.693,
  },
  {
    id: 3412,
    y: t,
    frame: axes(-78.186, 290.541, Math.PI / 2),
    depth: 8.176,
    rows: [1.545, 2.576, 3.601, 4.626, 5.651, 6.676],
    left: [5, 5, 5, 5, 5, 5],
    right: [5, 5, 5, 5, 5, 5],
    pitch: 0.747,
  },
  {
    id: 4408,
    y: f,
    frame: axes(-85.766, 290.659, Math.PI / 2),
    depth: 7.71,
    rows: [1.403, 2.422, 3.441, 4.46, 5.479, 6.498],
    left: [5, 5, 5, 5, 5, 5],
    right: [5, 5, 5, 5, 4, 4],
    pitch: 0.759,
  },
  {
    id: 4412,
    y: f,
    frame: axes(-77.632, 290.131, Math.PI / 2),
    depth: 7.641,
    rows: [1.351, 2.361, 3.371, 4.381, 5.391, 6.401],
    left: [5, 5, 5, 5, 5, 5],
    right: [5, 5, 5, 5, 4, 4],
    pitch: 0.751,
  },
];
for (const room of seminars) {
  room.tables = [];
  for (let i = 0; i < room.rows.length; i++) {
    const v = room.rows[i];
    for (const side of [-1, 1]) {
      const n = side === 1 ? room.right[i] : room.left[i];
      const edge = 0.603,
        w = n * room.pitch;
      const chairs: {
        u: number;
        v: number;
        chair: { id: string; x: number; z: number; angle: number; y: number };
      }[] = [];
      for (let k = 0; k < n; k++) {
        const u = side * (edge + (k + 0.5) * room.pitch);
        const [x, z] = room.frame.point(u, v + 0.49);
        const a =
          k === 0 ? room.frame.point(side * 0.165, v + 0.462) : undefined;
        const chair = seat(
          room.id + "/" + i + "/" + side + "/" + k,
          x,
          z,
          room.y,
          room.frame.angle + Math.PI,
          a,
        );
        chairs.push({ u, v: v + 0.49, chair });
      }
      room.tables.push({ u: side * (edge + w * 0.5), v, w, chairs });
    }
  }
}
// The grey stools and perimeter benches in 2402 are kept clear of
// the entrances. These are selectable seats outside the fixed banks.
export const cafeTables = [
  [-106.878, 285.743],
  [-104.152, 285.739],
  [-101.364, 285.724],
  [-106.871, 288.767],
  [-103.995, 288.644],
  [-101.269, 288.719],
  [-106.792, 291.649],
  [-104.003, 291.69],
];
export const cafeSeats = cafeTables.map(([x, z], i) =>
  seat("1402/" + i, x - 0.683, z, g, Math.PI / 2, [x - 0.713, z + 0.838]),
);
export const studySeats = [
  seat("3402/1", -105.984, 289.337, t, Math.PI / 2, [-105.984, 288.467]),
  seat("3402/2", -103.237, 289.337, t, -Math.PI / 2, [-103.237, 288.483]),
  seat("3229/1", -104.615, 340.946, t, Math.PI, [-103.751, 340.946]),
  seat("3229/2", -104.613, 344.073, t, 0, [-103.749, 344.073]),
  seat("4409/1", -100.099, 285.561, f, Math.PI, [-100.099, 286.342]),
];
for (const [i, x] of [
  -89.457, -88.218, -86.908, -84.732, -83.441, -82.06, -80.734, -79.393,
].entries())
  seat("1401/" + i, x, 305.903, g, Math.PI, [x, 305.194]);
export const northDrafting = [
  -103.953, -102.119, -100.285, -98.451, -96.617, -94.783, -92.949, -91.115,
  -89.281, -87.447, -85.613, -83.779, -81.945, -80.111, -78.277, -76.443,
  -74.609,
];
export const draftSeats = northDrafting.map((x, i) =>
  seat("2402/" + i, x, 285.914, ev3Floors[1], Math.PI, [x, 286.662]),
);
export const roofChairs = [
  [-108.165, 334.378, Math.PI],
  [-109.054, 336.246, -Math.PI / 2],
  [-111.793, 336.236, Math.PI / 2],
  [-109.054, 338.427, -Math.PI / 2],
  [-111.793, 338.415, Math.PI / 2],
  [-110.397, 339.742, Math.PI],
  [-112.077, 342.082, 0.465],
  [-111.144, 344.619, 1.744],
  [-108.422, 344.479, -1.941],
];
seat("3229/patio/1", -112.077, 342.082, t, 0.465, [-111.193, 341.696]);
// Student self-booking rooms. One TV on the east wall of each
// room. The deeper rooms have space for chairs at the table ends.
export interface Meeting {
  room: number;
  y: number;
  z: number;
  ends: number[];
  chairs?: any;
}

export const meetings = [
  { room: 3403, y: t, z: 290.656, ends: [1] } as Meeting,
  { room: 3401, y: t, z: 295.484, ends: [1, -1] },
  { room: 4407, y: f, z: 289.879, ends: [] },
  { room: 4403, y: f, z: 293.169, ends: [] },
  { room: 4401, y: f, z: 296.34, ends: [] },
];
for (const m of meetings) {
  m.chairs = [];
  const { room, y, z } = m;
  for (const end of m.ends) {
    const x = -97.948 + 1.594 * end;
    m.chairs.push(seat(room + "/end/" + end, x, z, y, (-Math.PI / 2) * end));
  }
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const x = -97.948 + (i - 1.5) * 0.634,
        v = z + 0.831 * s;
      const a = i === 0 ? [-99.742, v] : undefined;
      m.chairs.push(
        seat(room + "/" + i + "/" + s, x, v, y, s === -1 ? 0 : Math.PI, a),
      );
    }
}
export const ev3AisleSeats = seats.filter((s) => s.approach);
export function ev3SeatNear(x: number, z: number, y: number) {
  if (x < -113.5 || x > -69 || z < 284 || z > 346.378) return;
  let best!: { id: string; x: number; z: number; angle: number; y: number },
    limit = 0.56 ** 2;
  for (const s of ev3AisleSeats) {
    const [u, v, h] = s.approach;
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (Math.abs(y - h) < 0.41 && d < limit) {
      best = s;
      limit = d;
    }
  }
  return best;
}
