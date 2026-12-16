import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { ev1Levels } from "./ev1-floor.ts";
import { detail, fountain } from "./health-detail.ts";
import { obstacle } from "./ev1-tables.ts";
const [one, two, three] = ev1Levels;
const paint = 0xe1e1d9,
  aluminum = 0xaaaaa4,
  ink = 0x28332f;
const N = Math.PI,
  W = -N / 2,
  E = N / 2,
  S = 0;
function strip(
  b: Build,
  x: number,
  y: number,
  z: number,
  w = 1.591,
  d = 0.249,
  panels = false,
) {
  b.box(x, y + 0.032, z, w, 0.086, d, panels ? 0xadaca4 : paint);
  b.box(
    x,
    y - 0.018,
    z,
    w - 0.057,
    0.022,
    d - 0.049,
    0xfffdf8,
    0,
    0,
    0,
    t.sidelight,
  );
}
// Suspended tee grid at the lecture rooms, pillared ceilings over the
// student spaces and strip fixtures along the connecting passages.
function acoustic(
  b: Build,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  y: number,
  nx: number,
  nz: number,
) {
  const w = x1 - x0,
    d = z1 - z0;
  const h = y + (y === three ? 3.051 : 3.25);
  b.box((x0 + x1) / 2, h + 0.039, (z0 + z1) / 2, w, 0.075, d, 0xeae9e6);
  for (let i = 1; i < nx; i++)
    b.box(
      x0 + (i * w) / nx,
      h - 0.006,
      (z0 + z1) / 2,
      0.019,
      0.017,
      d,
      0xc0c0bc,
    );
  for (let j = 1; j < nz; j++)
    b.box(
      (x0 + x1) / 2,
      h - 0.008,
      z0 + (j * d) / nz,
      w,
      0.019,
      0.017,
      0xb3b4b3,
    );
  for (let i = 1; i < nx; i += 3)
    for (let j = 1; j < nz; j += 3) {
      const a = x0 + (w * (i + 0.5)) / nx,
        c = z0 + (d * (j + 0.5)) / nz;
      strip(
        b,
        a,
        h - 0.095,
        c,
        w / nx - 0.043,
        Math.min(d / nz - 0.044, 0.592),
        true,
      );
    }
  for (const i of [1, nx - 2]) {
    const x = x0 + (w * (i + 0.5)) / nx;
    b.box(x, h - 0.023, z0 + 0.52, 0.608, 0.034, 0.424, 0x9b9b94);
    for (const k of [-1, 0, 1])
      b.box(x, h - 0.045, z0 + 0.52 + 0.093 * k, 0.559, 0.028, 0.044, 0x747772);
  }
}
function classCeilings(b: Build) {
  for (const [y, x0, x1, z0, z1, nx, nz] of [
    [one, -48.476, -37.91, 315.281, 325.069, 10, 9],
    [three, -48.479, -37.67, 315.279, 325.049, 10, 9],
    [two, -42.773, -27.486, 327.546, 335.032, 13, 8],
    [two, -5.661, 6.377, 316.438, 323.891, 10, 7],
    [two, 0.457, 6.39, 324.066, 329.383, 6, 5],
    [two, -5.701, -0.931, 310.963, 316.27, 5, 5],
    [three, -60.253, -51.47, 312.837, 318.893, 8, 6],
    [three, -60.253, -51.47, 319.068, 325.027, 8, 6],
    [three, -3.556, 1.385, 310.953, 314.191, 5, 3],
    [three, -3.536, 2.716, 314.37, 317.616, 6, 3],
  ])
    detail(
      b,
      "EV1 · acoustic ceiling",
      (x0 + x1) / 2,
      y + 2.1,
      (z0 + z1) / 2,
      24,
      (g) => acoustic(g, x0, x1, z0, z1, y, nx, nz),
      y - 0.48,
      y + 5.09,
    );
}
function overhead(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  words: string,
  width = 2.099,
) {
  const u = Math.cos(a),
    v = Math.sin(a);
  for (const k of [-1, 1]) {
    b.box(
      x + k * u * width * 0.358,
      y + 3.134,
      z - k * v * width * 0.358,
      0.024,
      0.299,
      0.024,
      ink,
    );
  }
  b.box(x, y + 2.819, z, width, 0.457, 0.091, ink, a);
  b.box(x, y + 3.004, z, width + 0.014, 0.066, 0.094, 0x4b9853, a);
  b.sign(
    x + 0.052 * v,
    y + 2.773,
    z + 0.052 * u,
    width - 0.061,
    0.296,
    a,
    words,
    "#26322e",
    "#eeeeeb",
  );
}
function payphone(b: Build) {
  const x = -18.477,
    z = 313.507;
  b.box(x, two + 1.598, z, 0.224, 1.179, 0.636, 0x3a4762);
  b.box(x - 0.057, two + 1.457, z, 0.184, 0.821, 0.484, 0x777d80);
  b.box(x - 0.151, two + 1.713, z, 0.112, 0.142, 0.352, 0x1f2b32);
  b.box(x - 0.187, two + 1.453, z + 0.071, 0.047, 0.263, 0.214, 0x1b272e);
  for (let j = 0; j < 4; j++)
    for (let i = -1; i <= 1; i++)
      b.box(
        x - 0.217,
        two + 1.54 - 0.053 * j,
        z + 0.071 + i * 0.057,
        0.019,
        0.031,
        0.042,
        0xbabdbb,
      );
  for (const h of [1.244, 1.701])
    b.pole(x - 0.239, two + h, z - 0.161, 0.113, 0.131, ink, N / 2, 0, N / 2);
  b.pole(x - 0.296, two + 1.459, z - 0.16, 0.069, 0.402, ink);
  b.sign(
    x - 0.118,
    two + 2.06,
    z,
    0.545,
    0.154,
    W,
    "Phone",
    "#374868",
    "#ffffff",
  );
  obstacle(b, x, two, z, 0.361, 0.587, 1.89);
}
function lockers(
  b: Build,
  x: number,
  y: number,
  z: number,
  count: number,
  depth: number,
) {
  const inside = depth < 0 ? N : S;
  const d = Math.sign(depth);
  for (let i = 0; i < count; i++) {
    const X = x + i * 0.371;
    b.box(X, y + 0.949, z, 0.367, 1.887, 0.42, 0x868e88);
    for (const row of [0.52, 1.426]) {
      b.box(
        X,
        y + row,
        z + 0.214 * d,
        0.339,
        0.883,
        0.024,
        i % 4 === 1 ? 0x969e98 : 0x939995,
        inside,
      );
      b.box(
        X + 0.119 * d,
        y + row,
        z + 0.238 * d,
        0.041,
        0.128,
        0.032,
        0x595f5d,
      );
      for (const h of [0.246, 0.289])
        b.box(X, y + row + h, z + 0.229 * d, 0.154, 0.012, 0.016, 0x676b65);
    }
  }
  obstacle(b, x + (0.371 * (count - 1)) / 2, y, z, 0.371 * count, 0.441, 1.881);
}
function circulation(b: Build, i: number) {
  const y = ev1Levels[i],
    h = y + 2.961;
  for (const z of [313.938, 326.328]) {
    for (let j = 0; j < 9; j++) strip(b, -49.931 + 3.169 * j, h, z);
    for (let j = 0; j < 8; j++)
      b.box(-48.389 + j * 3.169, h + 0.18, z, 0.239, 0.316, 2.199, paint);
  }
  for (const x of [-57.826, -53.866]) strip(b, x, h, 326.308);
  for (const z of [317.33, 321.855]) {
    strip(b, -49.913, h, z, 0.228, 1.617);
    strip(b, -24.109, h, z, 0.254, 1.491);
  }
  for (const z of i ? [310.056, 330.246] : [312.268, 326.334]) {
    for (let j = 0; j < 8; j++) strip(b, -20.619 + 3.638 * j, h, z);
    b.box(-5.96, h + 0.182, z, 26.546, 0.316, 1.393, paint);
  }
  for (const z of [313.706, 318.079, 322.347, 326.55])
    strip(b, i ? 7.279 : 5.274, h, z, 0.254, 1.51);
  for (const z of [332.927, 337.27]) strip(b, 5.276, h, z, 0.248, 1.333);
  strip(b, -62.447, h, 326.294, 0.25, 2.186);
  strip(b, -27.931, h, 320.117, 0.24, 1.612);
  if (i !== 2) {
    strip(b, -67.249, h + 1.851, 326.327, 0.201, 2.128);
    strip(b, -30.862, h + 1.851, 320.119, 0.198, 1.819);
    strip(b, 5.317, h + 1.851, 342.267, 2.148, 0.201);
  }
}
export function ev1Halls(b: Build) {
  classCeilings(b);
  for (const [i, y] of ev1Levels.entries()) {
    detail(
      b,
      "EV1 · circulation " + (i + 1),
      -25.66,
      y + 1,
      320.203,
      62,
      (g) => circulation(g, i),
      y - 1.58,
      y + 5.631,
    );
  }
  // These signs face the direction of approach, with distinct backs.
  overhead(b, -53.212, one, 326.322, W, "132   •   138   •   139    ↑");
  overhead(b, -46.631, one, 326.332, E, "↑    Environment 2");
  overhead(b, -24, one, 316.791, S, "138   ·   ES Coffee Shop    ←");
  overhead(
    b,
    -20.616,
    two,
    309.228,
    N,
    "240   ←     Courtyard   ↑     221   →",
    3.31,
  );
  overhead(
    b,
    -20.628,
    two,
    331.014,
    S,
    "←   225      Courtyard   ↑      240   →",
    3.38,
  );
  overhead(b, -35.659, three, 313.943, E, "350  ·  353  ·  354   ↑");
  overhead(b, -24.226, three, 316.749, S, "←   350      317 · 324A   →");
  for (const z of [
    306.432, 313.551, 317.189, 320.273, 323.927, 327.151, 333.846,
  ]) {
    strip(b, -20.621, 4.291, z, 2.027, 0.452);
  }
  for (const z of [312.774, 315.409, 318.347, 321.611, 324.883, 327.592])
    b.box(-21.802, 4.729, z, 6.117, 0.421, 0.22, paint);
  for (const z of [309.164, 313.668, 317.958, 322.414, 326.77, 331.211])
    b.box(-20.654, 4.655, z, 0.084, 0.094, 3.941, 0x818886);
  payphone(b);
  fountain(b, -25.29, two, 317.274, E);
  fountain(b, -25.29, one, 317.274, E);
  lockers(b, -32.959, one, 314.818, 10, -1);
  lockers(b, -45.812, three, 327.161, 10, -1);
  lockers(b, -38.303, two, 325.429, 9, 1);
  for (const z of [310.249, 313.887, 317.998, 321.969])
    strip(b, -56.268, two + 2.978, z, 0.297, 1.706);
}
