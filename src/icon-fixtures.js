import { PI, textures as t } from "./build.js";
import { finish, graphite, nickel, plaster, quarter } from "./icon-interior.js";
import { chair, magazine } from "./icon-furniture.js";

const espresso = 0x333033;
const porcelain = 0xeff0ec;

export function bed(f, side, tint) {
  const { oak, fabric } = finish();
  f.block(0, 1.09, 1.432, 2.18);
  f.contact(0, 1.11, 2.33, 3.05);
  f.box(0, 0.485, 0.037, 1.456, 0.97, 0.074, espresso, oak);
  f.box(0, 0.184, 1.125, 1.384, 0.368, 2.102, 0x33292a, oak);
  for (const v of [0.606, 1.655]) {
    f.box(side * 0.704, 0.21, v, 0.024, 0.292, 1.035, 0x544342, oak);
    f.box(side * 0.732, 0.263, v, 0.032, 0.014, 0.217, nickel, t.zinc);
  }
  f.pad(0, 0.46, 1.1, 1.423, 0.213, 2.027, porcelain, fabric);
  f.pad(0, 0.56, 1.347, 1.47, 0.138, 1.613, 0xf6f2ed, fabric);
  f.pad(0, 0.639, 0.75, 1.486, 0.076, 0.291, 0xd3d2cf, fabric);
  for (const s of [-1, 1]) {
    f.pad(s * 0.352, 0.68, 0.292, 0.666, 0.203, 0.454, 0xede9e1, fabric, 0.23);
    f.pad(
      s * 0.393,
      0.789,
      0.48,
      0.395,
      0.416,
      0.158,
      s < 0 ? tint : 0x353539,
      fabric,
      -0.26,
      s * 0.057,
    );
  }
  f.pad(0, 0.632, 1.774, 1.483, 0.071, 0.565, tint, fabric);
  for (const v of [1.583, 1.609, 1.945, 1.971])
    f.box(0, 0.668, v, 1.389, 0.003, 0.01, 0xdad6cf);
  const u = 0.94 * side;
  f.block(u, 0.234, 0.395, 0.434);
  f.box(u, 0.267, 0.235, 0.395, 0.534, 0.43, espresso, oak);
  f.box(u, 0.423, 0.462, 0.381, 0.156, 0.024, 0x69514c, oak);
  f.box(u, 0.428, 0.486, 0.109, 0.017, 0.024, nickel, t.zinc);
  f.oval(u, 0.679, 0.228, 0.186, 0.295, 0.184, tint, t.painted);
  f.pole(u, 0.84, 0.228, 0.023, 0.178, nickel, t.zinc);
  f.shade(u, 1.002, 0.228, 0.336, 0.249, 0.336, 0xe4dbcf);
  f.pole(u, 0.878, 0.228, 0.332, 0.022, graphite);
  f.pole(u, 1.127, 0.228, 0.198, 0.015, graphite);
}

export function desk(b, x, z, a, tint) {
  const f = b.frame(x, z, a),
    { oak } = finish();
  f.block(0, 0.282, 1.14, 0.564);
  f.contact(0, 0.286, 1.874, 1.096);
  for (const side of [-1, 1]) {
    f.box(0.546 * side, 0.361, 0.28, 0.048, 0.722, 0.56, espresso, oak);
    f.box(0.282 * side, 0.613, 0.576, 0.554, 0.168, 0.033, 0x5f4d49, oak);
    f.box(0.282 * side, 0.638, 0.603, 0.149, 0.014, 0.021, nickel, t.zinc);
  }
  f.box(0, 0.744, 0.296, 1.152, 0.044, 0.592, 0x60514d, oak);
  f.box(0, 1.564, 0.008, 1.12, 0.48, 0.016, 0x2f2728);
  for (const x of [-0.547, 0, 0.547])
    f.box(x, 1.564, 0.144, 0.026, 0.424, 0.256, espresso, oak);
  for (const y of [1.338, 1.79])
    f.box(0, y, 0.144, 1.12, 0.028, 0.256, espresso, oak);
  for (let i = 0; i < 6; i++)
    f.box(
      -0.488 + i * 0.074,
      1.487 + (i % 3) * 0.021,
      0.15,
      0.061,
      0.27 + (i % 3) * 0.042,
      0.198,
      [tint, nickel, 0x833d31, plaster][i % 4],
    );
  magazine(f, 0.314, 1.352, 0.139, tint, 0.164);
  f.box(-0.105, 0.779, 0.318, 0.359, 0.026, 0.229, nickel, t.zinc);
  f.box(-0.105, 0.793, 0.29, 0.322, 0.003, 0.124, graphite);
  f.box(-0.105, 0.899, 0.184, 0.36, 0.23, 0.014, graphite, t.painted, -0.2);
  f.box(-0.105, 0.9, 0.193, 0.34, 0.204, 0.005, 0x2a3646, t.glass, -0.2);
  magazine(f, 0.313, 0.766, 0.354, tint, 0.197);
  chair(b, ...f.point(-0.035, 0.757), a + PI);
}

export function wardrobe(f, w, h) {
  const { oak } = finish();
  f.block(0, 0.298, w, 0.596, true);
  f.box(0, h / 2, 0.289, w, h, 0.578, espresso, oak);
  for (const side of [-1, 1]) {
    f.box(
      (w * side) / 4,
      h / 2,
      0.59,
      w / 2 - 0.012,
      h - 0.041,
      0.024,
      0xdad8d3,
      t.painted,
    );
    f.box(0.058 * side, 1.172, 0.66, 0.02, 0.782, 0.019, graphite, t.zinc);
    for (const y of [0.792, 1.552])
      f.box(0.058 * side, y, 0.6265, 0.02, 0.021, 0.049, graphite, t.zinc);
  }
}

export function laundry(f, h) {
  const { oak } = finish();
  f.block(0, 0.416, 0.916, 0.832, true);
  for (const s of [-1, 1])
    f.box(s * 0.439, h / 2, 0.415, 0.038, h, 0.83, 0x806f64, oak);
  f.box(0, (h + 1.882) / 2, 0.408, 0.84, h - 1.882, 0.816, 0x8d7f75, oak);
  for (const y of [0.463, 1.392]) {
    f.box(0, y, 0.39, 0.796, 0.926, 0.742, porcelain, t.painted);
    f.box(0, y + 0.331, 0.779, 0.792, 0.157, 0.036, 0xcbc9c4, t.zinc);
    f.box(0.203, y + 0.331, 0.801, 0.286, 0.113, 0.008, graphite, t.glass);
    f.pole(-0.091, y + 0.331, 0.812, 0.1, 0.03, nickel, t.zinc, quarter);
    f.pole(0, y - 0.057, 0.782, 0.58, 0.042, graphite, t.painted, quarter);
    f.pole(0, y - 0.057, 0.818, 0.548, 0.04, nickel, t.zinc, quarter);
    f.pole(0, y - 0.057, 0.838, 0.436, 0.018, 0x3e4852, t.glass, quarter);
  }
}

export function faucet(f, u, y, v) {
  f.pole(u, y + 0.122, v, 0.031, 0.244, nickel, t.zinc);
  let a = [u, y + 0.244, v];
  for (let i = 1; i <= 8; i++) {
    const angle = (i * PI) / 8;
    const b = [
      u,
      y + 0.244 + Math.sin(angle) * 0.094,
      v + 0.094 - Math.cos(angle) * 0.094,
    ];
    f.tube(a, b, 0.023, nickel);
    a = b;
  }
  f.pole(u, y + 0.217, v + 0.189, 0.04, 0.064, nickel, t.zinc);
  f.tube([u + 0.047, y + 0.011, v], [u + 0.071, y + 0.104, v], 0.019, nickel);
}

export function vanity(f, w) {
  const { stone, oak } = finish();
  f.block(0, 0.244, w, 0.488);
  f.box(0, 0.428, 0.225, w - 0.036, 0.856, 0.45, espresso, oak);
  f.box(0, 0.664, 0.462, w - 0.044, 0.337, 0.024, 0x716362, oak);
  for (const side of [-1, 1]) {
    f.box(
      (side * (w - 0.047)) / 4,
      0.28,
      0.461,
      (w - 0.057) / 2,
      0.405,
      0.022,
      0x474549,
      oak,
    );
    f.box(side * 0.046, 0.349, 0.491, 0.016, 0.142, 0.038, nickel, t.zinc);
  }
  f.box(0, 0.881, 0.249, w, 0.05, 0.498, 0x5b5b60, stone);
  f.pad(0, 0.939, 0.274, 0.548, 0.077, 0.368, porcelain, t.painted);
  f.pad(0, 0.967, 0.274, 0.46, 0.025, 0.296, 0xb6b7b5);
  f.pole(0, 0.983, 0.29, 0.045, 0.007, nickel, t.zinc);
  faucet(f, 0, 0.906, 0.059);
  f.box(0, 1.55, 0.015, w, 0.959, 0.03, nickel, t.zinc);
  f.glass(0, 1.55, 0.034, w - 0.032, 0.927, t.glass, 0xb4bcc0);
  f.box(0, 2.095, 0.043, w * 0.86, 0.059, 0.086, porcelain, t.daylight);
}

export function toilet(f) {
  f.block(0, 0.339, 0.436, 0.678);
  f.pad(0, 0.536, 0.114, 0.421, 0.477, 0.217, porcelain, t.painted);
  f.pole(0, 0.779, 0.114, 0.062, 0.009, nickel, t.zinc);
  f.pole(0, 0.163, 0.353, 0.319, 0.326, porcelain, t.painted);
  f.oval(0, 0.325, 0.438, 0.438, 0.234, 0.547, porcelain, t.painted);
  f.pad(0, 0.437, 0.438, 0.426, 0.049, 0.537, 0xdedfdc, t.painted);
}

export function shower(b, x, z, dx, dz) {
  const f = b.frame(x, z),
    { stone } = finish();
  f.block(dx * 0.452, dz * 0.452, 0.904, 0.904, true);
  f.box(dx * 0.452, 0.041, dz * 0.452, 0.904, 0.082, 0.904, 0xe9e8e4, stone);
  f.pole(dx * 0.451, 0.086, dz * 0.506, 0.083, 0.008, nickel, t.zinc);
  for (const [a, v] of [
    [0, dz * 0.891],
    [quarter, dx * 0.891],
  ]) {
    const wall = b.frame(x + (a ? v : dx * 0.452), z + (a ? dz * 0.452 : v), a);
    wall.glass(0, 1.056, 0, 0.904, 1.948);
    wall.box(0, 2.045, 0, 0.904, 0.03, 0.019, nickel, t.zinc);
  }
  f.pole(dx * 0.891, 1.057, dz * 0.891, 0.032, 1.95, nickel, t.zinc);
  f.pole(dx * 0.735, 1.04, dz * 0.943, 0.022, 0.357, nickel, t.zinc);
  for (const y of [0.881, 1.199])
    f.pole(dx * 0.735, y, dz * 0.921, 0.019, 0.056, nickel, t.zinc, quarter);
  f.pole(dx * 0.452, 1.092, dz * 0.052, 0.087, 0.104, nickel, t.zinc, quarter);
  f.pole(dx * 0.452, 1.965, dz * 0.141, 0.029, 0.282, nickel, t.zinc, quarter);
  f.pole(
    dx * 0.452,
    1.936,
    dz * 0.289,
    0.173,
    0.034,
    nickel,
    t.zinc,
    -dz * 0.416,
  );
}
