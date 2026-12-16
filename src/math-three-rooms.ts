import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { detail, partitions } from "./health-detail.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import {
  m3Levels,
  G,
  L,
  U,
  H,
  N,
  S,
  E,
  W,
  wing,
  hallZ,
  hallHeight,
  roof,
} from "./math-three-plan.ts";
import { m3Chairs, m3Desks, offset } from "./math-three-seats.ts";
const iron = 0x323133,
  oak = 0xb99a72,
  cream = 0xe0dccf,
  off = 0xedece6;
function theatre(b: Build) {
  // Each inclined wing has one planar face from the flat back aisle to
  // the lower teaching floor. Keep the presentation surface level.
  const stations = [-237.102, hallZ - 7.71, hallZ + 7.71, -203.072];
  const at = (i: number, z: number) =>
    [101.462, 103.106 + wing(z), 119.495 + wing(z), 126.639][i];
  for (let j = 1; j < 4; j++)
    for (let i = 1; i < 4; i++) {
      const n = stations[j - 1],
        s = stations[j];
      const q = [
        [at(i - 1, n), n],
        [at(i - 1, s), s],
        [at(i, s), s],
        [at(i, n), n],
      ];
      b.face(
        q.map(([x, z]) => [x, hallHeight(x, z), z]),
        t.broadloom,
        q.map(([x, z]) => [x * 0.79, z * 0.79]),
      );
    }
  const level = hallHeight(126);
  b.box(125.061, level + 5.173, hallZ, 2.762, 1.406, 26.904, cream);
  for (const z of [-237.102, -203.072]) {
    b.box(112.583, level + 0.327, z, 22.207, 3.881, 0.26, cream);
    b.walls
      .between(level - 0.21, G + 0.1)
      .add([101.462, z], [126.621, z], 0.121);
  }
  b.walls
    .between(level - 0.17, G + 0.08)
    .add([126.623, -237.081], [126.623, -203.087], 0.126);
  // F and G are the closed egress passages behind the angled front wall.
  const p = partitions(b, [], level, L - 0.275);
  p.line([115.338, -234.006], [123.714, -230.865], cream, 0.214);
  p.line([115.338, -206.972], [122.266, -209.241], cream, 0.214);
  p.z(-234.006, 115.338, 125.51, cream);
  p.z(-206.972, 115.338, 125.51, cream);
  p.x(115.338, -236.951, -234.006, cream);
  p.x(115.338, -206.972, -203.133, cream);
  p.x(125.56, -234.009, -206.971, cream);
  p.x(123.714, -234.006, -230.865, cream);
  p.x(122.266, -209.24, -206.971, cream);
  for (const z of [-232.335, -208.195]) {
    b.box(124.548, level + 1.196, z, 1.92, 2.394, 0.151, 0x96816b);
    b.walls
      .between(level - 0.129, L - 0.28)
      .add([123.589, z], [125.547, z], 0.081);
    b.box(124.379, level + 1.084, z + 0.09, 1.226, 2.154, 0.108, 0xb8aa93);
  }
  b.box(125.056, level + 4.582, hallZ, 0.98, 2.911, 21.56, cream);
  b.box(125.191, level + 1.899, hallZ, 0.11, 1.455, 18.859, 0x797775);
  b.box(125.114, level + 1.929, hallZ, 0.056, 1.372, 18.758, 0xe5e5df);
  b.box(125.015, level + 1.218, hallZ, 0.213, 0.041, 18.913, iron);
  b.box(125.096, level + 0.607, hallZ, 0.327, 0.611, 18.68, cream);
  b.box(122.341, level + 0.5, hallZ - 0.37, 1.049, 1, 2.138, 0x5d5850);
  b.box(122.341, level + 1.037, hallZ - 0.37, 1.074, 0.087, 2.278, 0x282c2c);
  b.walls
    .between(level - 0.247, level + 1.16)
    .add([122.341, hallZ - 0.921], [122.341, hallZ + 0.204], 0.514);
  for (const z of [hallZ - 1.009, hallZ - 0.25]) {
    b.box(122.523, level + 1.232, z, 0.056, 0.32, 0.51, iron);
    b.box(122.552, level + 1.225, z, 0.025, 0.277, 0.463, 0x335267);
  }
  for (const side of [-1, 1]) {
    b.box(
      111.849,
      3.616,
      side < 0 ? -236.834 : -203.359,
      16.746,
      2.133,
      0.201,
      0x636362,
    );
  }
  // Acoustic ceiling tiles and the four ceiling projectors.
  b.box(112.49, L - 0.355, hallZ, 21.921, 0.143, 33.698, 0xd7d6cc);
  for (let k = 0; k < 6; k++)
    for (let j = 0; j < 8; j++) {
      b.box(
        103.314 + k * 3.479,
        L - 0.471,
        -234.763 + j * 4.227,
        0.228,
        0.064,
        1.846,
        0xfffbeb,
      );
    }
  for (const z of [-230.715, -224.144, -215.786, -209.489]) {
    b.box(117.585, L - 0.726, z, 0.072, 0.59, 0.074, 0x70675e);
    b.box(117.585, L - 1.076, z, 0.645, 0.245, 0.714, iron);
    b.box(117.914, L - 1.06, z + 0.107, 0.103, 0.163, 0.167, 0x77958f);
  }
}
function desk(
  b: Build,
  {
    x,
    y,
    z,
    a,
    width: w,
    depth: d,
    style,
  }: {
    x: number;
    y: string | number;
    z: number;
    a: number;
    width: number;
    depth: number;
    style: string;
  },
) {
  const box = (
    u: number,
    h: number,
    v: number,
    W: number,
    H: number,
    D: number,
    m: number,
  ) => {
    const [X, Z] = offset(x, z, a, u, v);
    b.box(X, (y as number) + h, Z, W, H, D, m, a);
  };
  const fixed = style === "fixed",
    meeting = style === "meeting";
  box(0, 0.735, 0, w, 0.046, d, fixed ? 0xd6d6d2 : meeting ? oak : cream);
  const count = Math.max(2, Math.ceil(w / 1.54) + 1);
  for (let i = 0; i < count; i++) {
    const u = (w - 0.354) * (i / (count - 1) - 0.5),
      [X, Z] = offset(x, z, a, u, 0);
    const diff = fixed ? hallHeight(X, Z) - (y as number) : 0;
    box(u, 0.392 + 0.5 * diff, 0, 0.076, 0.668 - diff, 0.152, iron);
    box(u, 0.039 + diff, 0, 0.092, 0.063, 0.497, iron);
    if (fixed && i) box(u - 0.56, 0.777, -0.01, 0.162, 0.039, 0.079, iron);
  }
  if (fixed) {
    box(0, 0.558, 0.187, w - 0.081, 0.288, 0.039, iron);
    box(0, 0.248, -0.425, w - 0.29, 0.078, 0.078, iron);
  }
  const A = offset(x, z, a, -w * 0.5 + 0.269, 0),
    B = offset(x, z, a, w * 0.5 - 0.269, 0);
  b.walls
    .between((y as number) - 0.214, (y as number) + 0.738)
    .add(A, B, d * 0.49, false);
}
function chair(
  b: Build,
  {
    x,
    z,
    floor: y,
    style,
    angle: a,
  }: {
    x: number;
    z: number;
    floor: string | number;
    style: string;
    angle: number;
  },
) {
  const fixed = style === "fixed";
  b.shape(
    fixed ? chairShell.userData.furnitureLod : chairShell,
    x,
    (y as number) + 0.01,
    z,
    1,
    1,
    1,
    fixed ? 0x686967 : style === "computer" ? 0x3e616c : 0x616364,
    a,
  );
  if (fixed) b.box(x, (y as number) + 0.268, z, 0.075, 0.364, 0.096, iron, a);
  else b.shape(chairSled, x, (y as number) + 0.01, z, 1, 1, 1, iron, a);
  if (style === "computer") {
    const [u, v] = offset(x, z, a, 0, 0.838);
    b.box(u, (y as number) + 0.947, v, 0.075, 0.375, 0.058, iron, a);
    b.box(u, (y as number) + 1.119, v, 0.471, 0.317, 0.037, iron, a);
    b.box(
      u - 0.025 * Math.sin(a),
      (y as number) + 1.12,
      v - 0.025 * Math.cos(a),
      0.433,
      0.278,
      0.019,
      0x34566b,
      a,
    );
  }
}
export function m3Teaching(b: Build) {
  theatre(b);
  for (const [i, y] of m3Levels.entries()) {
    const top = m3Levels[i + 1] ?? roof;
    const here = (d: any) =>
      d.room !== 1006 && Math.floor(parseInt(d.room, 10) / 1000) === i + 1;
    detail(
      b,
      "M3 · Seminar and research rooms " + (i + 1),
      103,
      y,
      -219.117,
      45,
      (g) => {
        for (const d of m3Desks) if (here(d)) desk(g, d);
        for (const d of m3Chairs) if (here(d)) chair(g, d);
        if (i)
          for (const x of [103.137, 112.911])
            for (let j = 0; j < 8; j++)
              g.box(
                x,
                top - 0.311,
                -234.571 + j * 4.207,
                2.171,
                0.088,
                0.446,
                0xfff6e5,
              );
        if (i === 2 || i === 3) {
          g.box(87.347, y + 1.711, -199.168, 0.074, 1.446, 2.966, iron);
          g.box(87.405, y + 1.716, -199.168, 0.056, 1.384, 2.922, 0x3b4944);
        }
      },
      y - 0.166,
      top + 0.17,
    );
  }
  detail(
    b,
    "M3 1006 · Fixed lecture desks",
    112,
    G,
    -219.922,
    33,
    (g) => {
      for (const d of m3Desks) if (d.room === 1006) desk(g, d);
      for (const d of m3Chairs) if (d.room === 1006) chair(g, d);
    },
    -1.97,
    L + 0.119,
  );
}
