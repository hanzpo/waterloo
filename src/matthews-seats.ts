import { hallmanLevels } from "./hallman-floor.ts";
import { mFrame } from "./matthews-floor.ts";
const [one, two, three] = hallmanLevels;
const { PI } = Math,
  S = 0,
  N = PI,
  E = N / 2,
  W = -E;

// The teaching-room layout, tap points and occupancy all use these
// rows. Only offer places with a clear way back out of the row.
export const matthewsSeats: {
  id: string;
  x: number;
  z: number;
  angle: number;
  y: number;
  approach: number[];
}[] = [];
export const bmhChairs: {
  id: string;
  room: string | number;
  x: number;
  z: number;
  y: number;
  angle: number;
}[] = [];
function add(
  room: number | string,
  x: number,
  z: number,
  h: number,
  angle: number,
  approach?: number[],
) {
  const s = {
    id: "BMH/" + room + "/" + bmhChairs.length,
    room,
    x,
    z,
    y: h + 0.457,
    angle,
  };
  bmhChairs.push(s);
  if (approach) {
    const [a, c] = mFrame.point(x, z);
    const [p, q, y = h] = approach;
    matthewsSeats.push({
      id: s.id,
      x: a,
      z: c,
      angle: angle + mFrame.angle,
      y: s.y,
      approach: [...mFrame.point(p, q), y],
    });
  }
  return s;
}
export const lectureRows: {
  room: number;
  x: number;
  z: number;
  h: number;
  n: number;
  pitch: number;
  chairs: {
    id: string;
    room: string | number;
    x: number;
    z: number;
    y: number;
    angle: number;
  }[];
}[] = [];
function row(
  room: number,
  x: number,
  z: number,
  h: number,
  n: number,
  pitch: number,
  approachLeft: number[],
  approachRight: number[],
) {
  const chairs: {
    id: string;
    room: string | number;
    x: number;
    z: number;
    y: number;
    angle: number;
  }[] = [];
  for (let j = 0; j < n; j++) {
    const p = x + pitch * (j - (n - 1) * 0.5);
    chairs.push(
      add(
        room,
        p,
        z,
        h,
        N + ((j % 3) - 1) * 0.012,
        (j === 0 ? approachLeft : j === n - 1 ? approachRight : null)!,
      ),
    );
  }
  lectureRows.push({ room, x, z, h, n, pitch, chairs });
}
for (let i = 0; i < 6; i++) {
  const v = 10.386 + 1.081 * i;
  // The column behind the last two rows shortens the runs at left.
  row(
    1005,
    i < 4 ? 31.416 : 32.013,
    v,
    one,
    i < 4 ? 9 : 7,
    0.657,
    [i < 4 ? 27.963 : 29.117, v],
    [34.962, v],
  );
}
export const wheelchair1016 = [45.785, 10.388];
for (let j = 0; j < 3; j++) {
  const z = 11.279 + 1.061 * j;
  row(1016, 41.017, z, one, 12, 0.591, [36.796, z], (j ? [45.242, z] : null)!);
  const y = one + 0.128 * (j + 1),
    v = 14.528 + j * 1.055;
  row(1016, 38.948, v, y, 4, 0.613, (j < 2 ? [36.76, v, one] : null)!, [
    40.651,
    v,
    y,
  ]);
  row(
    1016,
    43.026,
    v,
    y,
    4,
    0.613,
    [41.472, v, y],
    (j < 2 ? [45.324, v, one] : null)!,
  );
}

// Half the long dimension and half the short dimension locate each
// opposite pair. Coordinates are metres on the diagonal drawing.
export const conferenceTables: {
  room: number;
  x: number;
  z: number;
  h: number;
  w: number;
  d: number;
}[] = [];
function conference(
  room: number,
  x: number,
  z: number,
  h: number,
  w: number,
  d: number,
  places: number,
  ends = false,
  side = 1,
) {
  conferenceTables.push({ room, x, z, h, w, d });
  for (const sign of [-1, 1]) {
    const a = x + sign * (w / 2 + 0.217);
    for (let i = 0; i < places; i++) {
      const v = z + d * ((i + 0.5) / places - 0.5);
      const use =
        i === Math.floor((places - 1) * 0.5) && (side === 0 || side === sign);
      add(
        room,
        a,
        v,
        h,
        sign === 1 ? W : E,
        (use ? [a + sign * (w < 1.4 ? 0.476 : 0.611), v] : null)!,
      );
    }
    if (ends) add(room, x, z + sign * (d / 2 + 0.221), h, sign === 1 ? N : S);
  }
}
conference(1019, 33.433, 3.426, one, 0.918, 1.327, 2, false, -1);
conference(1020, 33.452, 5.902, one, 0.938, 1.307, 2, false, -1);
conference(1021, 36.882, 4.887, one, 1.321, 3.073, 5, true, 0);
conference(1023, 42.598, 3.88, one, 1.208, 1.846, 2, true, -1);
conference(1048, 34.438, 38.112, one, 1.347, 4.181, 5, true, 0);
conference(2116, 44.723, 12.602, two, 1.897, 6.605, 9, true, 0);
conference(2216, 54.082, 16.64, two, 1.306, 3.629, 4, true, 0);
conference(2217, 54.093, 11.883, two, 1.177, 1.527, 2, false, -1);
conference(2219, 54.109, 8.732, two, 1.159, 1.547, 2, false, -1);
export const normAshton = [61.912, 16.432, three];
for (let i = 0; i < 16; i++) {
  const a = (i * PI) / 8,
    x = normAshton[0] + 2.521 * Math.sin(a),
    z = normAshton[1] + 2.521 * Math.cos(a);
  const use = [3, 5, 11, 13].includes(i);
  add(
    3119,
    x,
    z,
    three,
    a + PI,
    (use ? [x + 0.733 * Math.sin(a), z + 0.733 * Math.cos(a)] : null)!,
  );
}
for (const s of [-1, 1])
  for (let j = 0; j < 4; j++)
    add(
      3119,
      normAshton[0] + s * 3.842,
      14.91 + j * 0.726,
      three,
      s === 1 ? W : E,
    );

export const kinesiologyTables: number[][] = [];
for (const x of [22.702, 25.892]) {
  for (let j = 0; j < 3; j++) {
    const z = 3.119 + 3.381 * j;
    kinesiologyTables.push([x, z]);
    for (const side of [-1, 1]) {
      const p = x + side * 0.678;
      add(
        2402,
        p,
        z - 0.474,
        two,
        side === 1 ? W : E,
        (side === -1 ? [p - 0.665, z - 0.474] : null)!,
      );
      add(2402, p, z + 0.482, two, side === 1 ? W : E);
    }
  }
}
for (const v of [-5.928, -3.393])
  for (let j = 0; j < 5; j++)
    add(2420, 15.338 + 0.799 * j, v, two, S, (j === 0 ? [14.518, v] : null)!);
export const workstations: {
  x: number;
  z: number;
  desk: boolean;
  angle: number;
}[] = [];
for (const s of [-1, 1])
  for (let i = 0; i < 4; i++) {
    const x = s === 1 ? 57.787 : 53.275,
      z = 34.12 + 1.178 * i;
    const seatX = x - 0.551 * s;
    workstations.push({ x, z, desk: s === 1, angle: s === 1 ? E : W });
    add(1034, seatX, z, one, s === 1 ? E : W, [seatX - 0.801 * s, z]);
  }
add(1037, 48.998, 32.961, one, N, [50.197, 32.926]);

// Two study islands in the lounge plus the bookable room through
// its rear door. The central path from 1502 continues east to 1517.
export const studyTables: {
  x: string | number;
  z: string | number;
  w: number;
  d: number;
}[] = [];
for (const [room, x, z, n] of [
  ["1035B", 40.658, 33.721, 3],
  ["1035", 41.208, 25.811, 3],
  ["1035", 46.182, 25.942, 2],
] as [string, number, number, number][]) {
  const w = 1.182,
    d = 0.733 * n;
  studyTables.push({ x, z, w, d });
  for (const k of [-1, 1])
    for (let i = 0; i < n; i++) {
      const u = x + k * (w / 2 + 0.229),
        v = z + 0.726 * (i - (n - 1) * 0.5);
      add(
        room,
        u,
        v,
        one,
        k === 1 ? W : E,
        (i === 1 ? [u + k * 0.666, v] : null)!,
      );
    }
}
export const cafeTables = [
  [39.161, 18.002],
  [42.328, 18.035],
  [47.892, 10.341],
  [47.882, 14.14],
];
for (const [x, z] of cafeTables)
  for (const s of [-1, 1]) {
    const vertical = x > 47;
    const p = x + (vertical ? 0 : s * 0.529),
      q = z + (vertical ? s * 0.528 : 0);
    const a = vertical ? (s > 0 ? N : S) : s > 0 ? W : E;
    add("1502", p, q, one, a, [
      p + (vertical ? 0.642 : 0),
      q + (vertical ? 0 : 0.668),
    ]);
  }
