import type { Build } from "./build.ts";
import { textures as t, PI } from "./build.ts";
import { rect, sign } from "./health-detail.ts";
import { foldingTable, mobileChair } from "./health-teaching.ts";
import { hallmanLevels, gatheringRise } from "./hallman-floor.ts";
import { northChairs, northTables } from "./hallman-seats.ts";

const S = 0;
const [one, two, three] = hallmanLevels;
const iron = 0x42444a,
  ash = 0xd9b68a,
  grey = 0x52565a,
  steel = 0x969793,
  black = 0x242527;
function board(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  w: number,
  h: number,
  screen = false,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const panel = (
    u: number,
    v: number,
    d: number,
    l: number,
    H: number,
    D: number,
    m: number,
  ) => b.box(x + c * u + s * d, y + v, z - s * u + c * d, l, H, D, m, a);
  panel(0, 0, 0, w, h, 0.046, screen ? black : steel);
  panel(0, 0, 0.026, w - 0.063, h - 0.063, 0.013, screen ? 0x1a2027 : 0xebece6);
  if (screen) {
    panel(0, -h * 0.5 + 0.041, 0.034, 0.091, 0.021, 0.013, 0x87878a);
    panel(0.41 * w, -0.5 * h + 0.047, 0.038, 0.016, 0.017, 0.014, 0x9a3635);
  } else {
    panel(0, -h / 2, 0.06, w + 0.079, 0.042, 0.144, steel);
    for (const [u, m] of [
      [0.24, 0x275694],
      [0.5, black],
      [-0.28, 0x94313b],
    ])
      panel(u, -h / 2 + 0.035, 0.087, 0.171, 0.027, 0.025, m);
  }
}

function ceiling(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
) {
  const n = Math.floor(w / 1.215),
    m = Math.floor(d / 1.215);
  b.box(x, y, z, w, 0.092, d, 0xdfddd5);
  for (let i = 1; i < n; i++)
    b.box(x - w / 2 + (i * w) / n, y - 0.053, z, 0.021, 0.017, d, 0xbebfba);
  for (let j = 1; j < m; j++)
    b.box(x, y - 0.052, z - d / 2 + (j * d) / m, w, 0.014, 0.015, 0xc4c4bb);
  for (const s of [1, -1])
    for (let j = 1; j < m; j += 2) {
      const X = x + s * w * (n >= 4 ? 0.25 : 0.19),
        Z = z - d / 2 + ((j + 0.5) * d) / m;
      b.box(X, y - 0.079, Z, 0.695, 0.041, 1.211, 0xb8bab9);
      b.box(
        X,
        y - 0.103,
        Z,
        0.636,
        0.022,
        1.145,
        0xf3f7f4,
        0,
        0,
        0,
        t.daylight,
      );
    }
  for (const k of [-1, 1]) {
    const Z = z + k * d * 0.22;
    b.box(x, y - 0.06, Z, 0.602, 0.049, 0.61, 0x858784);
    for (let j = 0; j < 3; j++)
      b.box(
        x,
        y - 0.074 - 0.011 * j,
        Z,
        0.53 - j * 0.12,
        0.037,
        0.53 - j * 0.12,
        0xb5b4b0,
      );
  }
}

function meetingRooms(b: Build) {
  for (const { room, x, y, z, w, d, a } of northTables) {
    const pine = room === 1701 || room === 3725;
    if (pine) {
      b.box(x, (y as number) + 0.746, z, w, 0.057, d, ash, a);
      for (const sign of [-1, 1]) {
        b.box(
          x + Math.cos(a) * sign * w * 0.391,
          (y as number) + 0.36,
          z - Math.sin(a) * sign * w * 0.391,
          0.055,
          0.726,
          d * 0.788,
          0x635747,
          a,
        );
      }
    } else foldingTable(b, x, y as number, z, w, d, a, 0x6e6865);
    b.walls
      .between((y as number) - 0.134, (y as number) + 1.03)
      .rect(x, z, a ? d : w, a ? w : d, false);
  }
  for (const chair of northChairs) {
    const { x, y, z, angle, room } = chair;
    if (room === 1703 || room === 2703) {
      // Narrow, black mesh backs and open arms on a low five-caster pedestal.
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const place = (
        u: number,
        h: number,
        d: number,
        w: number,
        H: number,
        D: number,
        col: number,
      ) =>
        b.box(x + c * u + s * d, y + h, z - s * u + c * d, w, H, D, col, angle);
      place(0, -0.031, 0, 0.427, 0.074, 0.437, 0x303131);
      place(0, 0.243, -0.226, 0.423, 0.372, 0.034, 0x414245);
      place(0, 0.441, -0.223, 0.432, 0.038, 0.049, 0x202121);
      for (const sign of [-1, 1]) {
        place(sign * 0.192, 0.182, -0.219, 0.022, 0.479, 0.037, black);
        place(sign * 0.214, 0.113, -0.063, 0.027, 0.219, 0.038, black);
        place(sign * 0.214, 0.221, -0.047, 0.044, 0.036, 0.297, black);
      }
      b.pole(x, y - 0.232, z, 0.058, 0.354, 0x4b4d50);
      for (let i = 0; i < 5; i++) {
        const a = i * PI * 0.4;
        b.box(
          x + 0.127 * Math.cos(a),
          y - 0.379,
          z - 0.127 * Math.sin(a),
          0.282,
          0.035,
          0.037,
          black,
          a,
        );
        b.box(
          x + 0.248 * Math.cos(a),
          y - 0.415,
          z - 0.248 * Math.sin(a),
          0.056,
          0.074,
          0.046,
          0x212122,
          a,
        );
      }
    } else mobileChair(b, chair, 0x6c6e71);
    b.walls.between(y - 0.625, y + 0.387).rect(x, z, 0.406, 0.406, false);
  }
  for (const [h, z1, z2] of [
    [one, -50.29, -41.862],
    [two, -51.501, -40.611],
  ]) {
    b.floor(rect(13.161, 18.861, z1, z2), h + 0.011, t.broadloom);
    ceiling(b, 16.042, h + 3.122, (z1 + z2) / 2, 5.864, z2 - z1);
    board(b, 13.198, h + 1.533, (z1 + z2) * 0.5, PI / 2, 4.114, 1.412);
    board(b, 16.063, h + 1.892, z1 + 0.063, 0, 1.871, 1.064, true);
    const mid = (z1 + z2) * 0.5;
    b.box(16.331, h + 2.836, mid, 0.394, 0.164, 0.339, 0x454545);
    b.box(16.331, h + 2.969, mid, 0.071, 0.194, 0.067, black);
    b.pole(
      16.127,
      h + 2.818,
      mid - 0.069,
      0.102,
      0.041,
      0x282827,
      0,
      0,
      PI / 2,
    );
    b.box(13.195, h + 2.775, mid, 0.147, 0.166, 3.483, 0xe4dfd9);
    for (const side of [-1, 1]) {
      const x = 16.041 + side * 1.455;
      b.box(x, h + 1.015, z2 - 0.069, 2.721, 0.059, 0.267, 0xb3b3ac);
      const drop = (h > one ? 0.998 : 0.326) + (side < 0 ? 0.241 : 0);
      b.box(x, h + 2.944 - drop / 2, z2 - 0.026, 2.621, drop, 0.023, 0xd4d3c8);
      b.box(x, h + 2.934 - drop, z2 - 0.026, 2.629, 0.021, 0.044, 0xbdb3a8);
    }
  }
  // Spare stackable shells tucked between the seminar and its blinds.
  for (const [u, colour, count] of [
    [18.381, 0x333638, 3],
    [13.809, 0x454449, 3],
    [14.322, 0xdad9c6, 5],
  ]) {
    const v = -42.21;
    for (let j = 0; j < count; j++) {
      const h = one + j * 0.067;
      b.box(u, h + 0.445, v, 0.421, 0.041, 0.402, colour);
      b.box(u, h + 0.641, v + 0.196, 0.399, 0.39, 0.039, colour, 0, 0.15);
      for (const i of [-1, 1])
        for (const k of [-1, 1]) {
          b.box(
            u + i * (0.197 - 0.004 * j),
            h + 0.226,
            v + k * (0.194 - 0.006 * j),
            0.019,
            0.443,
            0.023,
            0x909592,
            0,
            -k * 0.071,
          );
        }
    }
    b.walls.between(one - 0.151, one + 1.102).rect(u, v, 0.422, 0.434);
  }
  b.floor(rect(19.241, 24.824, -43.608, -39.426), one + 0.011, t.broadloom);
  ceiling(b, 22.024, one + 3.231, -41.508, 5.808, 4.291);
  board(b, 21.316, one + 1.569, -43.548, S, 2.924, 1.317);
  // Felt divider, AV cart and planter are against the window wall in
  // the Faculty photograph, leaving both ends of the board unobstructed.
  b.box(19.248, one + 1.603, -41.473, 0.115, 3.205, 4.183, 0x4c4c4a);
  b.box(19.578, one + 1.603, -39.468, 0.538, 3.205, 0.109, 0x514e4d);
  for (const h of [0.144, 0.645, 0.808])
    b.box(19.757, one + h, -39.831, 0.659, 0.046, 0.536, black);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const x = 19.757 + i * 0.295,
        z = -39.831 + j * 0.229;
      b.box(x, one + 0.471, z, 0.034, 0.655, 0.039, black);
      b.box(x, one + 0.075, z, 0.062, 0.112, 0.082, 0x3e3e3e);
    }
  b.walls.between(one - 0.19, one + 0.842).rect(19.757, -39.831, 0.66, 0.536);
  b.walls.between(one - 0.19, one + 0.78).rect(21.269, -38.933, 2.159, 0.48);
  b.pole(21.584, one + 0.835, -38.998, 0.247, 0.232, 0x90765e);
  for (let k = 0; k < 14; k++) {
    const a = k * 2.398;
    const x = 21.584,
      z = -38.998;
    const r = k % 2 ? 0.255 : 0.172,
      ht = one + (k % 2 ? 1.022 : 1.093);
    const c = Math.cos(a),
      s = Math.sin(a);
    const green = [0x43733e, 0x668846, 0x3c6238, 0x71924b][k % 4];
    b.box(
      x + c * r * 0.51,
      ht - 0.051,
      z - s * r * 0.51,
      r + 0.049,
      0.029,
      0.085,
      green,
      a,
      0,
      0.419,
    );
    b.box(
      x + c * r * 1.21,
      ht - 0.064,
      z - s * r * 1.21,
      r * 0.735,
      0.031,
      0.094,
      green,
      a,
      0,
      -0.598,
    );
    b.box(
      x + c * r * 1.5,
      ht - 0.152,
      z - s * r * 1.5,
      r * 0.487,
      0.019,
      0.066,
      green,
      a,
      0,
      -1.136,
    );
  }
  b.box(21.269, one + 0.362, -38.933, 2.159, 0.716, 0.476, ash);
  for (const side of [-1, 1]) {
    b.box(
      21.259 + side * 0.528,
      one + 0.351,
      -39.192,
      1.037,
      0.633,
      0.039,
      0xc99768,
    );
    b.box(
      21.254 + side * 0.528,
      one + 0.597,
      -39.231,
      0.159,
      0.017,
      0.028,
      0x575657,
    );
  }
  b.box(21.212, one + 2.561, -38.653, 3.018, 0.893, 0.019, 0xd9d7d1);
  b.floor(rect(-12.927, -9.655, -55.522, -52.343), three + 0.012, t.broadloom);
  ceiling(b, -11.383, three + 3.246, -53.955, 3.373, 3.152);
  b.box(-12.854, three + 0.929, -53.921, 0.274, 0.068, 3.061, ash);
}

function gatheringSpace(b: Build) {
  const h = three + gatheringRise;
  ceiling(b, 21.962, h + 3.145, -43.011, 5.67, 7.354);
  // A movable circle leaves the entrance from the raised platform clear.
  const w = b.walls.between(h - 0.173, h + 1.246);
  for (let i = 1; i < 11; i++) {
    const a = (2 * PI * (i + 0.283)) / 12;
    const x = 21.933 + 2.019 * Math.sin(a),
      z = -43.032 + 2.424 * Math.cos(a);
    mobileChair(
      b,
      { x, z, y: h + 0.45, angle: a + PI },
      [0x555858, 0x455053, 0x6b6056][i % 3],
    );
    w.rect(x, z, 0.43, 0.43, false);
  }
  b.box(21.964, h + 0.461, -46.302, 2.593, 0.881, 0.512, 0xb28b64);
  b.box(21.968, h + 0.923, -46.283, 2.673, 0.062, 0.562, ash);
  board(b, 21.954, h + 1.806, -46.541, S, 1.973, 1.114, true);
  sign(
    b,
    25.043,
    h + 2.801,
    -40.303,
    PI / 2,
    "Indigenous Gathering Space",
    1.742,
  );
}

function desks(b: Build, h: number, u: number, v: number, n: number, a = 0) {
  const wall = b.walls.between(h - 0.149, h + 1.241);
  for (let i = 0; i < n; i++) {
    const x = u + i * 1.698;
    b.box(x, h + 0.745, v, 1.668, 0.063, 0.761, ash);
    for (const side of [-1, 1])
      b.box(x + side * 0.795, h + 0.371, v, 0.035, 0.738, 0.731, grey);
    b.box(x, h + 0.975, v + (a ? -0.267 : 0.267), 0.112, 0.421, 0.109, black);
    b.box(x, h + 1.129, v + (a ? -0.238 : 0.238), 0.652, 0.419, 0.047, iron);
    mobileChair(
      b,
      { x, z: v + (a ? 0.663 : -0.663), y: h + 0.457, angle: a },
      grey,
    );
    wall.rect(x, v + (a ? 0.262 : -0.262), 1.641, 1.282, false);
  }
}

export function northRooms(b: Build) {
  meetingRooms(b);
  gatheringSpace(b);
  desks(b, three, -9.938, -46.616, 4, PI);
  desks(b, three, 8.021, -47.528, 6, PI);
  desks(b, three, -9.909, -49.932, 4);
  desks(b, three, 8.094, -49.211, 6);
  // Low coffee tables and the loose seats in 2701 keep clear of 2801.
  b.box(21.267, two + 0.415, -41.009, 1.496, 0.083, 0.771, ash);
  for (const side of [-1, 1])
    b.box(
      21.267 + side * 0.57,
      two + 0.198,
      -41.009,
      0.081,
      0.346,
      0.667,
      iron,
    );
  for (const x of [20.461, 21.575])
    for (const s of [-1, 1]) {
      b.box(x, two + 0.281, -41.081 + 1.137 * s, 0.924, 0.472, 0.747, 0x45585b);
      b.box(x, two + 0.618, -41.081 + 1.474 * s, 0.921, 0.596, 0.146, 0x4d5c5d);
    }
  b.walls
    .between(two - 0.162, two + 1.087)
    .rect(21.037, -41.081, 2.21, 3.018, false);
}
