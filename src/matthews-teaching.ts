import type { Build } from "./build.ts";
import { CircleGeometry, CylinderGeometry } from "three";
import { PI, textures as t } from "./build.ts";
import { rect, sign } from "./health-detail.ts";
import { mobileChair, foldingTable, screen } from "./health-teaching.ts";
import { hallmanLevels } from "./hallman-floor.ts";
import {
  lectureRows,
  conferenceTables,
  normAshton,
  kinesiologyTables,
  bmhChairs,
  workstations,
} from "./matthews-seats.ts";

const [one, two] = hallmanLevels;
const S = 0,
  N = PI,
  E = N / 2;
const dark = 0x25232a,
  alloy = 0x9a9992,
  white = 0xeee9df,
  oak = 0xb28356,
  bronze = 0x594234;
export function tileCeiling(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  n = 2,
  linear = false,
) {
  b.box(x, y + 0.055, z, w, 0.094, d, 0xe6e4d8);
  const count = Math.ceil(w / 1.221),
    rows = Math.ceil(d / 1.222);
  for (let j = 1; j < count; j++)
    b.box(x + w * (j / count - 0.5), y, z, 0.017, 0.018, d, 0xc3c5c0);
  for (let j = 1; j < rows; j++)
    b.box(x, y, z + d * (j / rows - 0.5), w, 0.018, 0.017, 0xc2c5bf);
  const width = linear ? Math.min(w / n - 0.18, 3.708) : 1.121;
  for (let i = 0; i < n; i++) {
    const p = x + w * ((i + 0.5) / n - 0.5);
    for (let j = 1; j < rows; j += 2) {
      const q = z + d * (j / rows - 0.5);
      b.box(
        p,
        y - 0.047,
        q,
        width + 0.054,
        0.067,
        linear ? 0.134 : 0.557,
        alloy,
      );
      b.box(
        p,
        y - 0.092,
        q,
        width,
        0.034,
        linear ? 0.086 : 0.511,
        0xfdfdeb,
        0,
        0,
        0,
        t.daylight,
      );
    }
  }
}
function board(b: Build, x: number, y: number, z: number, w: number) {
  b.box(x, y + 1.641, z, w, 0.995, 0.043, alloy);
  b.box(x, y + 1.641, z + 0.026, w - 0.062, 0.928, 0.026, 0xeeede3);
  b.box(x, y + 1.154, z + 0.067, w + 0.064, 0.048, 0.146, alloy);
  for (const [k, m] of [
    [0.526, 0x303641],
    [0.91, 0x3b6090],
    [1.132, 0x94473f],
  ])
    b.box(x - w * 0.5 + k, y + 1.192, z + 0.092, 0.153, 0.028, 0.021, m);
}
function clock(b: Build, x: number, y: number, z: number) {
  b.pole(x, y, z, 0.347, 0.059, dark, 0, E);
  b.pole(x, y, z + 0.035, 0.308, 0.021, white, 0, E);
  b.box(
    x + 0.018,
    y + 0.051,
    z + 0.052,
    0.015,
    0.133,
    0.012,
    dark,
    0,
    0,
    -0.305,
  );
  b.box(
    x - 0.042,
    y - 0.006,
    z + 0.054,
    0.092,
    0.016,
    0.012,
    dark,
    0,
    0,
    0.062,
  );
}
function projector(b: Build, x: number, y: number, z: number) {
  b.pole(x, y + 0.207, z, 0.056, 0.439, dark);
  b.box(x, y, z, 0.371, 0.149, 0.285, 0x736f66);
  b.box(x, y + 0.009, z - 0.053, 0.381, 0.117, 0.179, white);
  b.pole(x + 0.085, y, z - 0.162, 0.074, 0.048, dark, 0, E);
}
function chair(
  b: Build,
  s: {
    id: string;
    room: string | number;
    x: number;
    z: number;
    y: number;
    angle: number;
  },
  style: string,
) {
  const { x, z, y: h, angle: a } = s;
  const y = h - 0.457,
    c = Math.cos(a),
    v = Math.sin(a);
  const box = (
    u: number,
    k: number,
    g: number,
    w: number,
    d: number,
    l: number,
    m: number,
    pitch = 0,
  ) => b.box(x + c * u + v * g, y + k, z - v * u + c * g, w, d, l, m, a, pitch);
  const leather = style === "leather",
    task = leather || style === "task";
  const finish = leather ? 0x352b27 : style === "lab" ? 0x53636a : 0x25252a;
  box(0, 0.423, 0, 0.43, 0.068, 0.422, finish);
  box(
    0,
    leather ? 0.752 : 0.651,
    -0.221,
    0.414,
    leather ? 0.523 : 0.347,
    0.052,
    finish,
    -0.072,
  );
  if (!task) {
    for (const k of [-0.186, 0.186]) {
      box(k, 0.235, 0.159, 0.023, 0.407, 0.023, alloy);
      box(k, 0.343, -0.171, 0.022, 0.649, 0.024, alloy, -0.064);
      box(k, 0.027, 0.007, 0.026, 0.023, 0.381, alloy);
    }
  } else {
    b.pole(x, y + 0.21, z, 0.069, 0.42, alloy);
    for (const u of [-0.234, 0.234]) {
      box(u, 0.586, 0.022, 0.046, 0.038, 0.225, finish);
      box(u, 0.494, -0.065, 0.023, 0.197, 0.029, alloy);
    }
    for (let j = 0; j < 5; j++) {
      const k = a + j * PI * 0.4;
      const local = (r: number): [number, number] => [
        x + Math.sin(k) * r,
        z + Math.cos(k) * r,
      ];
      const [p, q] = local(0.129),
        [r, t] = local(0.246);
      b.box(
        p,
        y + 0.086,
        q,
        0.034,
        0.033,
        0.256,
        leather ? alloy : dark,
        k,
        0.124,
      );
      b.box(r, y + 0.042, t, 0.041, 0.069, 0.067, dark, k);
    }
  }
}
function podium(b: Build, x: number, y: number, z: number) {
  const layer = b.walls.between(y - 0.146, y + 1.458);
  layer.rect(x, z, 0.857, 0.681);
  b.box(x, y + 0.501, z, 0.806, 0.943, 0.614, 0x3b3635);
  b.box(x, y + 0.079, z, 0.875, 0.118, 0.679, dark);
  b.box(x, y + 0.946, z, 0.916, 0.077, 0.723, dark);
  b.box(x, y + 1.108, z - 0.323, 0.909, 0.324, 0.061, dark);
  b.box(x, y + 0.993, z + 0.029, 0.379, 0.021, 0.257, 0x555457);
  b.box(x, y + 1.112, z - 0.118, 0.385, 0.222, 0.029, dark, 0, -0.152);
  b.box(x, y + 1.113, z - 0.101, 0.35, 0.193, 0.012, 0x365070, 0, -0.152);
  b.box(x - 0.341, y + 1.052, z + 0.014, 0.159, 0.069, 0.174, dark, 0, -0.458);
  b.box(
    x - 0.341,
    y + 1.091,
    z + 0.041,
    0.132,
    0.016,
    0.153,
    0x294467,
    0,
    -0.458,
  );
}
function lectureRoom(b: Build, room: number) {
  const stepped = room === 1016;
  const x = stepped ? 41.459 : 31.611,
    w = stepped ? 11.193 : 8.276;
  const y = one,
    z = 12.507,
    layer = b.walls.between(y - 0.117, y + 2.032);
  b.floor(
    rect(x - w / 2, x + w / 2, 7.912, stepped ? 16.25 : 17.151),
    y + 0.011,
    t.broadloom,
  );
  tileCeiling(b, x, y + 3.203, z, w, 9.228, 2, true);
  board(b, x, y, 7.966, stepped ? 7.417 : 6.045);
  projector(b, x, y + 2.863, 11.271);
  clock(b, x + w / 2 - 0.659, y + 2.409, 8.013);
  // The screen in 1005 is stored in its housing in the board view.
  b.box(x, y + 2.877, 8.162, 3.951, 0.164, 0.173, 0x575453);
  if (stepped) {
    b.box(x, y + 2.135, 8.222, 3.642, 1.501, 0.052, white);
    b.box(x, y + 1.369, 8.221, 3.738, 0.06, 0.068, dark);
  }
  for (const p of [x - w * 0.38, x + w * 0.38]) {
    b.box(p, y + 2.748, 7.963, 0.327, 0.467, 0.217, dark);
    b.box(p, y + 3.036, z, 0.347, 0.316, 9.182, white);
  }
  podium(b, stepped ? 37.067 : 34.753, y, 8.674);
  if (stepped) {
    // Two short banks on each tier and a continuous central aisle.
    for (let i = 0; i < 3; i++) {
      const l = 13.846 + i * 1.06,
        r = i < 2 ? l + 1.06 : 17.424;
      const top = y + (i + 1) * 0.128;
      b.box(41.002, top - 0.065, (l + r) * 0.5, 7.223, 0.13, r - l, 0x747067);
      b.floor(rect(37.397, 44.607, l, r), top + 0.007, t.broadloom);
      b.box(41.003, top + 0.009, l + 0.022, 7.215, 0.013, 0.042, alloy);
    }
  } else {
    b.box(28.128, y + 0.456, 8.301, 0.892, 0.913, 0.573, oak);
    b.box(28.135, y + 0.942, 8.309, 0.926, 0.061, 0.603, bronze);
    layer.rect(28.126, 8.306, 0.902, 0.579);
  }
  for (const { x, z, h, n, pitch, chairs } of lectureRows.filter(
    (r) => r.room === room,
  )) {
    const width = n * pitch,
      nTables = Math.ceil(n / 3);
    for (let i = 0; i < nTables; i++)
      foldingTable(
        b,
        x + width * ((i + 0.5) / nTables - 0.5),
        h,
        z - 0.454,
        width / nTables - 0.011,
        0.519,
        0,
        0x413f42,
      );
    layer.rect(x, z - 0.208, width - 0.148, 0.847, false);
    for (const s of chairs) chair(b, s, "lecture");
    if (h > y + 0.001) {
      b.box(x, h + 0.817, z - 0.763, width, 0.106, 0.051, white);
      for (const k of [-1, 1])
        b.box(
          x + k * (width / 2 - 0.027),
          h + 0.514,
          z - 0.749,
          0.054,
          0.681,
          0.053,
          white,
        );
    }
  }
  for (const [p, r] of stepped
    ? [
        [36.413, 16.201],
        [45.447, 16.201],
      ]
    : [[35.226, 17.137]]) {
    sign(b, p, y + 2.729, r, N, "EXIT", 0.428, 0x55403d);
  }
}
export function lectureRooms(
  group: (
    name: string,
    pos: number[],
    r: number,
    draw: (b: Build) => void,
    low: number,
    high: number,
  ) => void,
) {
  group(
    "1005",
    [31.42, 1.563, 12.537],
    22,
    (b: Build) => lectureRoom(b, 1005),
    -0.333,
    4.022,
  );
  group(
    "1016",
    [41.431, 1.722, 12.533],
    24,
    (b: Build) => lectureRoom(b, 1016),
    -0.333,
    4.022,
  );
}

// 1019 and 1020 are the two compact TA rooms. 1021 and 1023
// have pale folding tables visible behind a band of privacy film.
const footprints = {
  1019: [31.88, 34.82, 2.18, 4.61],
  1020: [31.88, 34.82, 4.74, 7.062],
  1021: [34.958, 38.557, 2.178, 7.048],
  1023: [40.829, 44.469, 2.184, 5.382],
  1048: [32.622, 36.234, 34.373, 41.615],
  2116: [42.37, 47.24, 7.748, 17.364],
  2216: [52.029, 56.11, 13.551, 19.643],
  2217: [52.029, 56.11, 10.344, 13.423],
  2219: [52.029, 56.11, 7.186, 10.206],
};
function meetingRoom(
  b: Build,
  {
    room,
    x,
    z,
    h,
    w,
    d,
  }: { room: number; x: number; z: number; h: number; w: number; d: number },
) {
  const [l, r, n, s] = footprints[room as keyof typeof footprints];
  const task = room === 2116 || room === 1048;
  const film = room === 1021 || room === 1023 || room >= 2216;
  b.floor(rect(l, r, n, s), h + 0.012, t.broadloom);
  tileCeiling(
    b,
    (r + l) / 2,
    h + 2.907,
    (n + s) / 2,
    r - l,
    s - n,
    task ? 2 : 1,
  );
  if (room === 1048) {
    b.floor(rect(r, 38.291, 38.08, 41.623), h + 0.011, t.broadloom);
    tileCeiling(b, 37.28, h + 2.905, 39.844, 2.098, 3.561, 1);
    for (let j = 0; j < 4; j++) {
      b.box(
        36.175,
        h + 1.526,
        34.802 + j * 0.838,
        0.081,
        2.554,
        0.821,
        0xe7bc4b,
      );
      b.box(
        32.737,
        h + 2.294,
        35.132 + j * 1.584,
        0.048,
        1.688,
        1.542,
        0xe6e1d3,
      );
    }
    b.box(33.491, h + 2.781, 37.794, 0.787, 0.086, 6.688, oak);
    b.box(33.561, h + 2.629, 37.794, 0.147, 0.124, 6.691, white);
    b.box(x, h + 1.421, n + 0.058, r - l - 0.058, 2.804, 0.066, 0x675f57);
  }
  if (film) {
    // The glazing continues above and below the stripe.
    if (room < 2000) {
      b.box(
        room === 1021 ? 36.984 : 42.384,
        h + 1.223,
        n - 0.071,
        2.896,
        0.276,
        0.017,
        0xc8c8bb,
      );
    } else {
      for (const side of [-1, 1]) {
        const p = side === 1 ? 56.172 : 51.957;
        const a = side === 1 ? n - 0.048 : n + 1.082,
          finish = side === 1 ? s - 1.077 : s + 0.044;
        b.box(
          p,
          h + 1.112,
          (a + finish) / 2,
          0.021,
          0.637,
          finish - a,
          0xb3b4b2,
        );
        b.box(p, h + 1.489, (a + finish) / 2, 0.044, 0.084, finish - a, white);
        for (let i = 1; i < 4; i++)
          b.box(
            p,
            h + 1.629,
            a + (i * (finish - a)) / 4,
            0.091,
            3.256,
            0.074,
            white,
          );
      }
    }
  }
  if (room === 2116) {
    for (const p of [42.503, 44.704, 47.026])
      b.box(p, h + 1.487, 17.392, 0.146, 2.948, 0.168, bronze);
    b.box(44.766, h + 1.064, 17.344, 4.699, 0.218, 0.177, oak);
    for (const p of [42.81, 43.439, 44.012, 45.409, 46.025, 46.628]) {
      b.box(p, h + 1.643, 17.416, 0.055, 3.242, 0.057, dark);
    }
  }
  const podium = room === 1048 || room === 2216 || room === 2116;
  if (podium) {
    const px = room === 2116 ? 44.221 : x;
    screen(b, px, h + 1.771, n + 0.187, S, room === 1048 ? 1.253 : 1.573);
    b.box(px, h + 1.218, n + 0.228, 0.739, 0.083, 0.068, dark);
    b.box(px - 0.34, h + 0.884, n + 0.165, 0.024, 0.65, 0.022, dark);
  } else {
    b.box(
      x,
      h + 1.657,
      s - 0.073,
      Math.min(r - l - 0.236, 2.133),
      1.122,
      0.071,
      alloy,
    );
    b.box(
      x,
      h + 1.656,
      s - 0.119,
      Math.min(r - l - 0.284, 2.085),
      1.059,
      0.042,
      white,
    );
  }
  if (room === 1021 || room === 1023) {
    for (const k of [-1, 1])
      foldingTable(b, x, h, z + (k * d) / 4, d / 2 - 0.013, w, E, 0xd8d1c5);
    if (room === 1021) {
      b.pole(x, h + 0.816, z, 0.113, 0.103, white);
      for (let k = 0; k < 6; k++) {
        const a = k * 2.33;
        b.tube(
          [x, h + 0.846, z],
          [x + 0.079 * Math.cos(a), h + 0.993, z + 0.079 * Math.sin(a)],
          0.011,
          0x557b48,
        );
        b.pole(
          x + 0.079 * Math.cos(a),
          h + 0.994,
          z + 0.079 * Math.sin(a),
          0.074,
          0.043,
          k % 2 ? 0xc56041 : 0xdbb152,
        );
      }
    }
  } else {
    const finish =
      room === 1048 ? 0x696464 : room === 2116 ? 0xdcc9b3 : 0xdedbd5;
    const count = d > 4.3 ? 3 : d > 2.29 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const p = z + d * ((i + 0.5) / count - 0.5);
      foldingTable(b, x, h, p, d / count - 0.005, w, E, finish);
      if (task || room === 2216)
        b.box(x, h + 0.766, p, 0.113, 0.009, 0.167, 0x81817d);
    }
  }
  const layer = b.walls.between(h - 0.073, h + 1.018);
  layer.rect(
    x,
    z,
    w + 0.677,
    d +
      (task || room === 2216 || room === 1021 || room === 1023 ? 0.629 : -0.13),
    false,
  );
  for (const c of bmhChairs.filter((c) => c.room === room)) {
    if (task) chair(b, c, "task");
    else mobileChair(b, c, room >= 2216 ? 0x303037 : 0xcec8bf);
  }
}

function ashton(b: Build) {
  const [x, z, y] = normAshton;
  b.floor(rect(57.47, 66.204, 12.781, 19.882), y + 0.009, t.broadloom);
  tileCeiling(b, x, y + 2.993, z, 8.727, 7.011, 3);
  // The sixteen-place round table has a four-colour centrepiece
  // and eight additional seats against the two side walls.
  b.pole(x, y + 0.378, z, 1.621, 0.743, bronze);
  const disk = new CylinderGeometry(0.5, 0.5, 1, 48);
  for (const [dy, w, h, m] of [
    [0.706, 4.363, 0.062, 0x38231d],
    [0.753, 4.418, 0.047, 0x975a31],
    [0.802, 1.554, 0.041, dark],
  ])
    b.shape(disk, x, y + dy, z, w, h, w, m);
  const quadrant = new CircleGeometry(0.721, 14, 0, E);
  for (const [j, colour] of [0x252329, 0xecdfbe, 0xe9ba18, 0xbc2b24].entries())
    b.shape(quadrant, x, y + 0.826, z, 1, 1, 1, colour, j * E + 0.384, -E);
  b.pole(x + 0.188, y + 0.883, z + 0.961, 0.074, 0.208, dark);
  b.box(x + 0.188, y + 1.019, z + 0.961, 0.128, 0.121, 0.109, 0x323438);
  const layer = b.walls.between(y - 0.084, y + 1.157);
  const ring = (a: number): [number, number] => [
    x + 2.657 * Math.sin(a),
    z + 2.657 * Math.cos(a),
  ];
  for (let i = 0; i < 24; i++)
    layer.add(ring((i * PI) / 12), ring(((i + 1) * PI) / 12), 0.037, false);
  for (const c of bmhChairs.filter((c) => c.room === 3119))
    chair(b, c, "leather");
  b.box(x, y + 1.479, 12.934, 8.674, 2.942, 0.214, 0x423936);
  board(b, x, y, 13.082, 7.953);
  b.box(x, y + 1.791, 13.205, 2.926, 2.351, 0.103, 0x443835);
  screen(b, x, y + 1.888, 13.276, S, 2.377);
  clock(b, 65.761, y + 2.345, 13.117);
  podium(b, 59.133, y, 13.846);
  b.box(65.687, y + 1.538, 19.622, 0.706, 3.041, 0.391, oak);
  for (let j = 0; j < 7; j++) {
    b.box(57.531, y + 1.465, 13.487 + j * 0.926, 0.109, 2.939, 0.909, 0x86533b);
  }
}

function computing(b: Build) {
  const y = one;
  b.floor(rect(52.933, 58.171, 33.193, 39.497), y + 0.01, t.broadloom);
  tileCeiling(b, 55.529, y + 2.89, 36.161, 5.136, 6.62, 2);
  for (const { x, z, desk, angle } of workstations) {
    const sign = desk ? 1 : -1;
    foldingTable(b, x, y, z, 1.167, 0.664, angle, 0xc39f70);
    screen(b, x + 0.201 * sign, y + 1.194, z, -angle, 0.579);
    b.box(x + 0.232 * sign, y + 0.862, z, 0.047, 0.219, 0.084, dark);
    b.box(x - 0.109 * sign, y + 0.782, z, 0.145, 0.036, 0.434, 0x3b393c);
    b.box(
      x - 0.126 * sign,
      y + 0.794,
      z + 0.361 * sign,
      0.093,
      0.047,
      0.059,
      dark,
    );
    if (desk) b.box(x + 0.187, y + 0.319, z + 0.296, 0.204, 0.579, 0.298, dark);
    else b.box(x + 0.191, y + 0.811, z - 0.149, 0.063, 0.09, 0.184, 0x524c49);
  }
  for (const p of [54.281, 55.275]) {
    b.box(p, y + 0.582, 39.034, 0.731, 1.097, 0.669, 0xcbc9bc);
    b.box(p, y + 0.966, 39.036, 0.749, 0.146, 0.697, 0x474b52);
    b.box(p, y + 1.226, 39.021, 0.605, 0.138, 0.493, white);
    b.box(p, y + 1.119, 38.677, 0.201, 0.113, 0.044, 0x516675);
  }
  b.walls.between(y - 0.073, y + 1.376).rect(54.796, 39.036, 1.72, 0.696);
  for (const x of [53.539, 57.424])
    b.walls.between(y - 0.108, y + 1.378).rect(x, 35.909, 1.07, 4.755);
  for (const c of bmhChairs.filter((c) => c.room === 1034 || c.room === 1037))
    chair(b, c, "task");
  foldingTable(b, 49.04, y, 32.463, 1.433, 0.551);
  screen(b, 49.031, y + 1.225, 32.221, S, 0.602);
  b.walls.between(y - 0.095, y + 1.26).rect(49.057, 32.693, 1.478, 1.031);
}

function teachingLabs(b: Build) {
  const y = two,
    layer = b.walls.between(y - 0.152, y + 1.231);
  tileCeiling(b, 24.122, y + 3.014, 7.376, 6.497, 13.711, 2);
  tileCeiling(b, 16.681, y + 2.948, -4.535, 5.294, 4.862, 2);
  board(b, 24.853, y, 0.665, 4.388);
  screen(b, 24.206, y + 1.824, 0.78, S, 2.171);
  for (const [x, z] of kinesiologyTables) {
    foldingTable(b, x, y, z, 2.124, 0.852, E, 0xbab3a7);
    layer.rect(x, z, 1.584, 2.084, false);
  }
  for (const z of [-5.36, -2.826]) {
    // 2420 is the compact wet lab. The worktops have a raised service
    // strip and a sink at the far end of each bench.
    b.box(16.957, y + 0.419, z + 0.21, 4.038, 0.739, 0.233, 0xa79d8d);
    b.box(16.972, y + 0.757, z, 4.122, 0.066, 0.743, 0x574f48);
    for (let i = 0; i < 5; i++) {
      const p = 15.365 + 0.803 * i;
      b.box(p, y + 0.417, z + 0.318, 0.765, 0.687, 0.028, 0xb7aca3);
      b.box(p + 0.247, y + 0.558, z + 0.345, 0.036, 0.147, 0.032, alloy);
    }
    b.box(18.592, y + 0.795, z + 0.049, 0.572, 0.019, 0.397, alloy);
    b.box(18.604, y + 0.806, z + 0.052, 0.504, 0.009, 0.318, 0x686867);
    b.pole(18.693, y + 0.982, z + 0.294, 0.033, 0.374, alloy);
    b.tube(
      [18.693, y + 1.161, z + 0.294],
      [18.693, y + 1.161, z + 0.151],
      0.015,
      alloy,
    );
    b.pole(18.693, y + 1.123, z + 0.151, 0.037, 0.093, alloy);
    layer.rect(16.946, z - 0.211, 4.043, 1.172, false);
    b.box(16.946, y + 0.813, z + 0.321, 4.038, 0.072, 0.085, alloy);
    for (let j = 0; j < 5; j++)
      b.box(
        15.413 + j * 0.799,
        y + 0.882,
        z + 0.316,
        0.139,
        0.109,
        0.052,
        white,
      );
  }
  for (const c of bmhChairs.filter((c) => c.room === 2402 || c.room === 2420))
    chair(b, c, "lab");
}
export function meetingRooms(
  group: (
    name: string,
    pos: number[],
    r: number,
    draw: (b: Build) => void,
    low: number,
    high: number,
  ) => void,
) {
  for (const r of conferenceTables) {
    group(
      String(r.room),
      [r.x, r.h + 1.57, r.z],
      21,
      (b: Build) => meetingRoom(b, r),
      r.h - 0.316,
      r.h + 4.008,
    );
  }
  group(
    "3119 · Norm Ashton",
    [61.944, 9.132, 16.61],
    23,
    ashton,
    7.271,
    11.876,
  );
  group(
    "1034 · Computing",
    [55.415, 1.744, 35.906],
    22,
    computing,
    -0.371,
    4.11,
  );
  group(
    "Teaching laboratories",
    [21.457, 5.616, 2.397],
    27,
    teachingLabs,
    3.477,
    7.888,
  );
}
