import { textures as t } from "./build.js";
import { finish, graphite, nickel, quarter } from "./icon-interior.js";
import { chair, pendant } from "./icon-furniture.js";
import { faucet } from "./icon-fixtures.js";

const granite = 0x35353a;
const enamel = 0xa29c95;

function cupboards(f, x, y, v, w, h, count, upper = false) {
  const { oak } = finish();
  for (let i = 0; i < count; i++) {
    const mid = x + ((i + 0.5 - count / 2) * w) / count;
    const width = w / count - 0.008;
    f.box(mid, y, v, width, h, 0.022, upper ? 0xf4eee3 : enamel, oak);
    f.box(
      mid,
      y,
      v + 0.013,
      width - 0.095,
      h - 0.104,
      0.004,
      upper ? 0xd8d2c9 : 0x88817a,
      oak,
    );
    const u = mid + (i % 2 ? -1 : 1) * (width / 2 - 0.042);
    const handleY = y + (upper ? -1 : 1) * (h / 2 - 0.154);
    f.box(u, handleY, v + 0.044, 0.014, 0.188, 0.016, nickel, t.zinc);
    for (const side of [-1, 1])
      f.box(
        u,
        handleY + side * 0.072,
        v + 0.024,
        0.013,
        0.013,
        0.026,
        nickel,
        t.zinc,
      );
  }
}

function sink(f, x, v) {
  f.box(x, 0.924, v, 0.684, 0.011, 0.432, nickel, t.zinc);
  for (const side of [-1, 1]) {
    f.pad(x + side * 0.161, 0.928, v, 0.297, 0.012, 0.374, 0x747778, t.zinc);
    f.pole(x + side * 0.161, 0.936, v - 0.04, 0.052, 0.004, graphite);
  }
  faucet(f, x, 0.92, v - 0.264);
}

function range(f, x) {
  f.box(x, 0.502, 0.326, 0.739, 0.812, 0.652, 0x9a9591, t.zinc);
  f.box(x, 0.921, 0.339, 0.736, 0.026, 0.611, graphite, t.glass);
  for (const u of [-0.169, 0.169])
    for (const v of [0.176, 0.477]) {
      const dia = u * (v - 0.38) > 0 ? 0.224 : 0.176;
      f.pole(x + u, 0.935, v, dia, 0.003, 0x8f8d89, t.zinc);
      f.pole(x + u, 0.938, v, dia - 0.009, 0.003, graphite);
    }
  f.box(x, 0.485, 0.67, 0.72, 0.567, 0.036, nickel, t.zinc);
  f.glass(x, 0.472, 0.689, 0.55, 0.377, t.glass, 0x1b1618);
  f.box(x, 0.779, 0.691, 0.726, 0.042, 0.077, nickel, t.zinc);
  f.box(x, 1.015, 0.097, 0.73, 0.215, 0.119, nickel, t.zinc);
  f.box(x, 1.036, 0.158, 0.194, 0.101, 0.005, graphite);
  for (const u of [-0.289, -0.183, 0.183, 0.289])
    f.pole(x + u, 1.019, 0.181, 0.063, 0.05, graphite, t.painted, quarter);
  f.box(x, 1.722, 0.209, 0.739, 0.382, 0.418, nickel, t.zinc);
  f.glass(x - 0.058, 1.717, 0.422, 0.557, 0.311, t.glass, 0x181617);
  f.box(x + 0.287, 1.717, 0.447, 0.034, 0.305, 0.058, nickel, t.zinc);
  f.box(x, 1.508, 0.194, 0.741, 0.046, 0.388, graphite);
  f.box(x, 1.48, 0.288, 0.471, 0.01, 0.043, 0xfffae9, t.lit);
}

export function fridge(f) {
  const { oak } = finish();
  f.block(0, 0.365, 0.84, 0.73, true);
  f.box(0, 2.265, 0.295, 0.839, 0.79, 0.59, 0x756f65, oak);
  cupboards(f, 0, 2.261, 0.601, 0.838, 0.768, 2);
  f.box(0, 0.935, 0.326, 0.832, 1.87, 0.652, 0x767373, t.zinc);
  f.box(0, 0.34, 0.685, 0.827, 0.546, 0.066, nickel, t.zinc);
  f.box(0, 0.511, 0.751, 0.69, 0.037, 0.066, nickel, t.zinc);
  for (const side of [-1, 1]) {
    f.box(side * 0.211, 1.245, 0.684, 0.408, 1.24, 0.064, nickel, t.zinc);
    f.box(side * 0.062, 1.169, 0.747, 0.029, 0.847, 0.062, nickel, t.zinc);
  }
}

export function kitchen(f, hasSink) {
  const { stone, oak } = finish();
  f.block(1.4, 0.333, 2.8, 0.666);
  f.box(1.4, 0.048, 0.29, 2.799, 0.096, 0.58, graphite);
  f.box(1.4, 1.419, 0.015, 2.794, 0.998, 0.026, granite, stone);
  f.box(1.4, 2.235, 0.184, 2.8, 0.622, 0.368, enamel, oak);
  f.box(1.4, 2.603, 0.199, 2.8, 0.114, 0.398, 0xefe9e1, oak);
  for (const u of [0.082, 1.043, 2.584]) {
    f.box(u, 1.146, 0.034, 0.078, 0.122, 0.012, graphite);
    for (const y of [1.121, 1.171])
      f.box(u, y, 0.041, 0.043, 0.031, 0.002, 0x544e4d);
  }
  if (hasSink) {
    f.block(3.09, 0.324, 0.58, 0.648, true);
    f.box(3.09, 1.33, 0.307, 0.58, 2.66, 0.614, 0x77716d, oak);
    cupboards(f, 3.09, 1.35, 0.625, 0.566, 2.507, 1);
  }
  for (const [x, w, n] of [
    [0.714, 1.428, 3],
    [2.486, 0.628, 2],
  ]) {
    f.box(x, 0.487, 0.302, w, 0.782, 0.604, 0x766f68, oak);
    f.box(x, 0.899, 0.333, w, 0.042, 0.666, granite, stone);
    f.box(x, 1.68, 0.2, w, 0.488, 0.347, 0xb0a9a1, oak);
    f.box(x, 1.428, 0.29, w * 0.86, 0.016, 0.032, 0xffedd8, t.lit);
    cupboards(f, x, 1.988, 0.385, w, 1.112, n, true);
  }
  cupboards(f, 1.8, 2.23, 0.385, 0.74, 0.606, 2, true);
  cupboards(f, 0.397, 0.49, 0.615, 0.794, 0.768, 2);
  cupboards(f, 2.486, 0.49, 0.615, 0.628, 0.768, 2);
  f.box(1.112, 0.485, 0.63, 0.621, 0.769, 0.052, nickel, t.zinc);
  f.box(1.112, 0.809, 0.663, 0.619, 0.112, 0.014, graphite, t.glass);
  f.box(1.112, 0.791, 0.674, 0.257, 0.039, 0.009, 0x565657);
  range(f, 1.8);
  if (hasSink) sink(f, 0.408, 0.381);
  else {
    f.box(0.402, 0.929, 0.397, 0.507, 0.018, 0.303, 0xbe9567, oak);
    f.pole(0.926, 1.062, 0.164, 0.124, 0.284, 0xf4ede1);
  }
}

export function breakfast(b, x, z, a, bar = false) {
  const { stone, oak } = finish();
  const f = b.frame(x, z, a);
  const w = bar ? 1.64 : 2.36,
    d = bar ? 1.014 : 1.1;
  f.block(0, 0, w, d);
  f.contact(0, 0, w + 0.96, d + 0.82);
  f.box(0, 0.042, 0.085, w - 0.178, 0.084, d - 0.355, graphite);
  f.box(0, 0.481, 0.124, w - 0.096, 0.794, d - 0.314, enamel, oak);
  f.box(0, 0.899, 0, w, 0.042, d, granite, stone);
  cupboards(f, 0, 0.483, d / 2 - 0.022, w - 0.127, 0.766, 4);
  if (!bar) sink(f, -0.192, 0.17);
  const count = bar ? 2 : 3;
  for (let i = 0; i < count; i++)
    chair(
      b,
      ...f.point((i - (count - 1) * 0.5) * 0.698, -d / 2 - 0.206),
      a,
      true,
    );
  for (const u of [-0.281, 0.281]) {
    if (bar) b.downlight(...f.point(u * w, 0));
    else pendant(f, u * w, 0, b.h, 2.005);
  }
  for (let i = 0; i < 3; i++)
    f.pole(
      w * 0.331,
      0.931 + i * 0.021,
      -0.138,
      0.232,
      0.021,
      0xdedbd1,
      t.painted,
    );
  f.pole(w * 0.331, 1.033, 0.111, 0.085, 0.226, 0x668990, t.painted);
  f.pole(w * 0.331, 1.157, 0.111, 0.073, 0.022, graphite);
}
