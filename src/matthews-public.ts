import type { Build } from "./build.ts";
import { textures as t, PI } from "./build.ts";
import { rect, sign, fountain } from "./health-detail.ts";
import { mobileChair, foldingTable, screen } from "./health-teaching.ts";
import { tileCeiling } from "./matthews-teaching.ts";
import { inM, turn, matthewsDoors } from "./matthews-floor.ts";
import { hallmanLevels } from "./hallman-floor.ts";
import { studyTables, cafeTables, bmhChairs } from "./matthews-seats.ts";

const [one, two, three] = hallmanLevels;
const S = 0,
  N = PI,
  E = PI / 2,
  W = -E;
const ash = 0xd2a16c,
  plaster = 0xece7de,
  oak = 0xb98153,
  iron = 0x414449,
  dark = 0x373739;
const maroon = 0x802851,
  teal = 0x317476;
const print = [0xe4ae37, 0xf9f6e4, 0x74a09a, 0xe99376, 0xeee2c4, 0xa2345d];

function notice(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  w = 1.837,
) {
  const box = (
    u: number,
    h: number,
    r: number,
    W: number,
    H: number,
    D: number,
    c: number,
  ) =>
    b.box(
      x + u * Math.cos(a) + r * Math.sin(a),
      y + h,
      z - u * Math.sin(a) + r * Math.cos(a),
      W,
      H,
      D,
      c,
      a,
    );
  box(0, 1.628, 0.125, w + 0.066, 1.166, 0.072, iron);
  box(0, 1.628, 0.173, w, 1.102, 0.025, 0x96745e);
  const cols = Math.max(1, Math.floor(w / 0.367)),
    pitch = w / cols;
  for (let j = 0; j < cols * 2; j++) {
    const p = pitch * ((j % cols) - (cols - 1) * 0.5),
      q = 1.348 + 0.501 * (j % 2) + ((j * 7) % 5) * 0.019;
    const h = j % 4 === 1 ? 0.294 : 0.412,
      w = pitch * (j % 5 === 1 ? 0.854 : 0.747);
    box(p, q, 0.191, w, h, 0.005, print[(j * 7 + 2) % 6]);
    box(p, q + 0.083, 0.198, w - 0.041, 0.059, 0.006, 0xf7f4eb);
    box(p, q + 0.012, 0.198, w * 0.61, 0.012, 0.008, dark);
    box(p, q - 0.028, 0.198, w * 0.61, 0.012, 0.009, dark);
    box(p, q + h * 0.426, 0.198, 0.017, 0.017, 0.011, 0xaf333d);
  }
}
function sofa(b: Build, x: number, z: number, a: number, w: number, c: number) {
  const part = (
    u: number,
    h: number,
    r: number,
    W: number,
    H: number,
    D: number,
    m: number,
  ) =>
    b.box(
      x + u * Math.cos(a) + r * Math.sin(a),
      one + h,
      z - u * Math.sin(a) + r * Math.cos(a),
      W,
      H,
      D,
      m,
      a,
    );
  part(0, 0.181, 0, w - 0.147, 0.261, 0.658, dark);
  part(0, 0.289, 0, w, 0.257, 0.798, c);
  for (const s of [-1, 1]) {
    part(s * (w / 2 - 0.071), 0.519, 0, 0.131, 0.332, 0.813, c);
    part(s * (w / 4 - 0.071), 0.475, 0.093, w / 2 - 0.149, 0.143, 0.588, c);
    part(s * (w / 4 - 0.005), 0.659, -0.296, w / 2 - 0.012, 0.619, 0.211, c);
  }
  b.walls
    .between(one, one + 0.936)
    .rect(
      x,
      z,
      a === S || a === N ? w : 0.787,
      a === S || a === N ? 0.797 : w,
      false,
    );
}
function shop(b: Build) {
  // The 1035A office counter looks back through the glass. The TV
  // belongs to the separate reservable study room alongside it.
  const wall = b.walls.between(one, one + 1.273);
  for (const [x, w] of [
    [41.114, 4.872],
    [45.771, 4.174],
  ]) {
    tileCeiling(b, x, one + 2.958, 33.746, w, 3.812, 2);
    b.floor(
      rect(x - w / 2, x + w / 2, 31.872, 35.591),
      one + 0.009,
      t.broadloom,
    );
  }
  screen(b, 40.894, one + 1.646, 35.534, N, 1.522);
  b.box(40.823, one + 0.681, 35.512, 0.077, 1.341, 0.061, iron);
  b.box(40.937, one + 0.489, 35.467, 0.127, 0.083, 0.063, iron);
  const x = 46.489,
    z = 33.642;
  wall.rect(x, z, 2.523, 0.617, false);
  b.box(x, one + 0.498, z, 2.522, 0.986, 0.629, 0x343038);
  b.box(x, one + 0.553, z - 0.327, 2.479, 0.799, 0.032, maroon);
  b.box(x, one + 1.039, z, 2.639, 0.105, 0.712, ash);
  b.sign(
    x,
    one + 0.563,
    z - 0.351,
    1.157,
    0.292,
    N,
    "AHSUM",
    "#802851",
    "#ffefdc",
  );
  b.box(47.128, one + 1.226, z, 0.257, 0.275, 0.163, iron);
  b.box(47.128, one + 1.299, z - 0.097, 0.243, 0.118, 0.041, 0x211f24);
  b.box(46.154, one + 1.121, z, 0.486, 0.057, 0.294, 0xf3dba3);
  const rx = 46.062,
    rz = 35.322;
  b.box(rx, one + 1.067, rz, 2.731, 2.145, 0.396, iron);
  wall.rect(rx, rz, 2.748, 0.443, false);
  for (let j = 0; j < 5; j++) {
    const y = one + 0.239 + j * 0.389;
    b.box(rx, y, rz - 0.016, 2.705, 0.046, 0.621, plaster);
    for (let k = 0; k < 14; k++) {
      if ((k * 17 + j * 5) % 13 === 0) continue;
      const id = (j * k + Math.floor(k / 3)) % 6,
        u = rx + (k - 6.5) * 0.181;
      const h = 0.149 + 0.016 * id;
      b.box(
        u,
        y + h * 0.5 + 0.023,
        rz - 0.239,
        0.152,
        h,
        0.13,
        print[id],
        0.051 * id,
      );
      b.box(u, y + h * 0.54 + 0.025, rz - 0.311, 0.101, 0.047, 0.022, plaster);
    }
  }
}
function lounge(b: Build) {
  const w = b.walls.between(one, one + 1.034);
  tileCeiling(b, 43.534, one + 3.171, 23.194, 8.194, 1.856, 3);
  tileCeiling(b, 44.783, one + 3.169, 27.934, 11.859, 7.561, 3);
  for (const { x, z, w: width, d } of studyTables) {
    foldingTable(b, x as number, one, z as number, d, width, E, 0xded1ba);
    w.rect(x as number, z as number, width + 0.774, d, false);
  }
  for (const s of bmhChairs)
    if (s.room === "1035" || s.room === "1035B")
      mobileChair(b, s, s.room === "1035B" ? iron : teal);
  sofa(b, 40.864, 30.996, N, 2.448, maroon);
  sofa(b, 39.186, 29.878, E, 1.691, 0x55515a);
  sofa(b, 49.991, 26.702, W, 2.36, teal);
  sofa(b, 45.864, 23.347, S, 1.948, 0x635f6c);
  for (const [p, q] of [
    [40.892, 29.742],
    [48.816, 26.978],
  ]) {
    b.pole(p, one + 0.429, q, 0.757, 0.042, ash);
    b.pole(p, one + 0.209, q, 0.103, 0.405, iron);
    b.pole(p, one + 0.026, q, 0.443, 0.05, iron);
    w.rect(p, q, 0.672, 0.671, false);
  }
  notice(b, 47.569, one, 24.032, S, 1.897);
  notice(b, 38.615, one, 26.496, E, 1.871);
  shop(b);
}
function sanctuary(b: Build) {
  const y = three;
  tileCeiling(b, 53.905, y + 2.926, 33.667, 3.761, 6.476, 1);
  b.floor(rect(52.009, 55.782, 30.418, 36.902), y + 0.012, t.broadloom);
  // The availability slider is next to the door to the quiet room.
  b.box(51.833, y + 1.51, 34.22, 0.071, 0.163, 0.346, 0xf4efe3);
  b.box(51.787, y + 1.515, 34.154, 0.031, 0.141, 0.136, 0x4c7667);
  b.box(54.028, y + 0.026, 33.163, 2.493, 0.021, 4.472, 0x887366);
  for (const j of [-1, 1]) {
    b.box(54.028 + j * 1.136, y + 0.038, 33.163, 0.071, 0.007, 4.379, 0xc8b38f);
    b.box(54.028, y + 0.038, 33.163 + j * 2.118, 2.404, 0.008, 0.071, 0xc8b38f);
  }
  // A low shoe rack, rolled mats and cloth cushions keep the centre clear.
  const layer = b.walls.between(y, y + 0.817);
  layer.rect(53.766, 36.651, 2.736, 0.476, false);
  for (const p of [52.424, 53.757, 55.106])
    b.box(p, y + 0.255, 36.623, 0.056, 0.513, 0.496, oak);
  for (const r of [0.075, 0.279, 0.527])
    b.box(53.761, y + r, 36.629, 2.717, 0.042, 0.533, ash);
  for (let j = 0; j < 5; j++) {
    const p = 54.177 + 0.175 * j;
    b.pole(
      p,
      y + 0.871,
      36.641,
      0.162,
      0.667,
      j % 2 === 0 ? 0x738277 : 0x7c6f8a,
    );
    b.pole(p, y + 1.206, 36.641, 0.047, 0.006, iron);
  }
  for (let i = 0; i < 3; i++)
    b.pole(
      53.179 + 0.713 * i,
      y + 0.139,
      31.233,
      0.473,
      0.211,
      i === 1 ? 0x918370 : 0x587272,
    );
}

// Parapet lamps and the letter spacing follow the view from the
// main-floor atrium. The gallery edge here turns 45° with the stairs.
function atrium(b: Build) {
  const a = -3 * turn;
  const at = (r: number): [number, number, number] => [
    49.075 + Math.sin(a) * r,
    two - 0.842,
    19.215 + Math.cos(a) * r,
  ];
  b.box(...at(0.087), 2.967, 0.306, 0.052, plaster, a);
  b.sign(
    ...at(0.119),
    2.929,
    0.288,
    a,
    "APPLIED HEALTH SCIENCES",
    "#eae5db",
    "#69442d",
  );
  for (const [x, z] of cafeTables) {
    b.pole(x, one + 0.751, z, 0.737, 0.041, ash);
    b.pole(x, one + 0.715, z, 0.716, 0.034, iron);
    b.pole(x, one + 0.353, z, 0.091, 0.709, iron);
    b.pole(x, one + 0.038, z, 0.472, 0.064, dark);
    const horizontal = x < 47;
    b.walls
      .between(one, one + 1)
      .rect(
        x,
        z,
        horizontal ? 1.213 : 0.657,
        horizontal ? 0.657 : 1.213,
        false,
      );
  }
  for (const s of bmhChairs) if (s.room === "1502") mobileChair(b, s, 0x805467);
  for (const x of [40.881, 46.121]) {
    b.box(x, one + 1.473, 22.126, 2.318, 0.18, 0.024, 0xdedbd5);
    b.box(x, one + 1.301, 22.125, 2.319, 0.07, 0.025, maroon);
  }
  notice(b, 33.023, one, 22.186, N, 0.964);
  notice(b, 51.991, one, 15.312, W, 2.873);
  fountain(b, 51.897, one, 17.686, W);
  notice(b, 51.981, one, 10.861, W);
}
const portalTitles: Record<string, string> = {
  "1430 Green": "B.C. Matthews Hall",
  "1432 EXP": "BMH",
  "1432 Court": "BMH",
  "1431 West": "Expansion   •   EXP",
  "1430 Atrium": "Atrium",
  1501: "BMH",
  "1405A": "Hallman South",
  1035: "Student Lounge",
  "1035A": "AHSUM",
  "1035B": "Study",
  1034: "Computing",
  3119: "Norm Ashton",
  3023: "Sanctuary",
  3801: "BMH",
};
function plaques(b: Build) {
  for (const d of matthewsDoors) {
    if (/^(1433|15[012][249]|250[156]|351[09]|3506)$/.test(d.name)) continue;
    const a = d.angle,
      title = portalTitles[d.name],
      num = d.name.split(" ")[0];
    const text = !title
      ? num
      : d.width < 1.4 && Number(num) >= 1000
        ? num + "   " + title
        : title;
    const w = Math.min(d.width + 0.123, Math.max(0.547, text.length * 0.089));
    const pos = 0.129;
    // Back each sign on both glass and plaster, keeping the thin
    // jamb clear of the hinge, swing and sightline through the door.
    b.box(
      d.x + 0.053 * Math.sin(a),
      d.y + 2.776,
      d.z + 0.053 * Math.cos(a),
      w - 0.049,
      0.17,
      0.155,
      iron,
      a,
    );
    sign(
      b,
      d.x + pos * Math.sin(a),
      d.y + 2.776,
      d.z + pos * Math.cos(a),
      a,
      text,
      w,
    );
  }
}
function strips(
  b: Build,
  x: number,
  y: number,
  z: number,
  a = 0,
  length = 1.231,
) {
  b.box(x, y - 0.051, z, length + 0.074, 0.101, 0.392, 0x898784, a);
  b.box(x, y - 0.113, z, length, 0.031, 0.348, 0xfff9e7, a, 0, 0, t.daylight);
}
function passageLights(b: Build, i: number) {
  const y = hallmanLevels[i],
    h = y + (i === 2 ? 3.639 : i ? 3.46 : 3.48);
  if (i < 2) {
    for (let j = 0; j < 9; j++) {
      const [p, q] = inM(-6.877 + 4.197 * j, i ? -4.898 : -5.377);
      strips(b, p, h, q, -turn);
    }
    for (let j = 0; j < 6; j++)
      strips(b, 2.952 + 4.26 * j, h, i ? -7.899 : -0.084, 0);
    for (let j = 0; j < 5; j++) strips(b, 29.301 + 4.066 * j, h, 0.987, 0);
    if (i) {
      for (let j = 0; j < 4; j++) strips(b, 20.123, h, -4.361 + 4.756 * j, E);
    } else {
      for (let j = 0; j < 2; j++) strips(b, 0.086, h, -14.638 + 3.582 * j, E);
    }
  }
  for (const [p, q] of [
    [53.422, 4.133],
    [34.477, 23.637],
    [59.251, 23.136],
  ])
    strips(b, p, h, q, 0, 1.137);
  if (i !== 2) {
    for (const [p, q] of [
      [34.708, 19.613],
      [50.421, 4.121],
    ])
      strips(b, p, h, q, 0);
  }
  if (i > 0) {
    for (const q of [8.694, 12.818, 17.052])
      strips(b, i === 1 ? 57.062 : 55.702, h, q, E);
  }
  for (const q of [26.297, 30.431, 34.742]) {
    strips(b, [37.356, 36.011, 35.768][i], h, q, E);
    strips(b, i === 1 && q > 29 ? 47.998 : 51.347, h, q, E);
  }
  for (let j = 0; j < 4; j++) {
    const p = 54.538 + 4.115 * j;
    strips(b, p, h, [8.141, 6.373, 5.866][i]);
    strips(b, p, h, 21.128);
    if (i) strips(b, 38.735 + 4.042 * j, h, i === 1 ? 38.357 : 38.927);
  }
  if (i === 2)
    for (const p of [40.372, 44.133, 48.882]) strips(b, p, h, 24.834);
}
// The current plan leaves 2115 open to passage 2502 and the
// Hallman link. A shallow study counter fits along the west wall.
function studyCounter(b: Build) {
  const x = 47.846,
    z = 2.702;
  b.box(x, two + 0.776, z, 0.603, 0.059, 4.211, ash);
  for (let j = 0; j < 6; j++) {
    const q = z + (j - 2.5) * 0.679;
    b.box(x - 0.289, two + 0.941, q, 0.051, 0.294, 0.248, plaster);
    b.box(x - 0.26, two + 0.939, q, 0.015, 0.043, 0.064, iron);
    mobileChair(
      b,
      { x: x + 0.526, y: two + 0.456, z: q, angle: W },
      j % 2 ? teal : 0x7c695b,
    );
  }
  for (const q of [z - 1.998, z, z + 1.998])
    b.box(x, two + 0.391, q, 0.592, 0.753, 0.054, iron);
  b.walls.between(two, two + 1.056).rect(x + 0.193, z, 0.883, 4.172, false);
}
function west(b: Build) {
  for (const [i, y] of [one, two].entries()) {
    for (const [x, z, a] of [
      [3.587, -4.048, N],
      [19.337, -4.044, N],
      [-2.942, -4.048, N],
    ]) {
      const [p, q] = inM(x, z);
      notice(b, p, y, q, a - turn, 1.522);
    }
    const floor = i ? "2" : "1";
    const [p, q] = inM(11.071, -4.057);
    sign(
      b,
      p - 0.038,
      y + 2.662,
      q - 0.124,
      N - turn,
      "Level " + floor + "   •   Elevator",
      1.885,
    );
    const [u, v] = inM(24.371, -4.102);
    sign(
      b,
      u + 0.042,
      y + 2.647,
      v - 0.057,
      N - turn,
      i ? "BMH    •    2402   →" : "1005   •   1016   →",
      1.706,
    );
  }
}
export function publicRooms(
  group: (
    name: string,
    pos: number[],
    r: number,
    draw: (b: Build) => void,
    low?: number,
    high?: number,
  ) => void,
) {
  group("Signs and corridors", [36.412, 5.269, 11.091], 68, (b: Build) => {
    plaques(b);
    studyCounter(b);
    west(b);
    for (const i of [0, 1, 2]) passageLights(b, i);
  });
  group("1502 · Atrium", [45.451, 3.143, 17.972], 33, atrium);
  group("1035 · Lounge", [44.472, 1.716, 27.193], 27, lounge, -0.372, 4.42);
  group(
    "3023 · Sanctuary",
    [53.955, 9.12, 33.813],
    19,
    sanctuary,
    7.282,
    11.711,
  );
}
