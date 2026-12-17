import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { ringPaving } from "./ring-paving.ts";
import { PI, textures as t } from "./build.ts";
import { ringGrade } from "./ring-grade.ts";
import { atZ } from "./ring-paving.ts";

const steel = 0x929b9d,
  graphite = 0x515454;

// Square galvanized sections. Ends are buried in another section or post.
// Four open sides take eight triangles, including on the diagonal braces.
function member(
  b: Build,
  metal: MeshStandardMaterial,
  a: number[],
  c: number[],
  depth: number,
  width: number,
) {
  const dx = c[0] - a[0],
    dz = c[2] - a[2],
    dy = c[1] - a[1];
  const run = Math.hypot(dx, dz),
    len = Math.hypot(run, dy);
  const u = dx / run,
    v = dz / run,
    k = dy / len;
  const end = ([x, y, z]: number[]) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => {
      const s = i * depth * 0.5,
        h = j * width * 0.5;
      return [
        x + v * s - k * u * h,
        y + (h * run) / len,
        z - u * s - k * v * h,
      ];
    });
  const p = end(a),
    q = end(c);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    b.face([p[i], p[j], q[j], q[i]], metal, [
      [0, 0],
      [1, 0],
      [1, len],
      [0, len],
    ]);
  }
}

export function grille(
  b: Build,
  metal: MeshStandardMaterial,
  a: [number, number],
  c: [number, number],
  count: number,
) {
  const dx = c[0] - a[0],
    dz = c[1] - a[1],
    angle = Math.atan2(dx, dz);
  const point = (k: number, rise: number) => {
    const x = a[0] + (dx * k) / count,
      z = a[1] + (dz * k) / count;
    return [x, (ringGrade(x, z) ?? 0) + rise, z];
  };
  for (let j = 0; j <= count; j++) {
    const [x, h, z] = point(j, 0);
    b.box(x, h + 0.662, z, 0.064, 1.112, 0.062, steel, angle);
    b.box(x, h + 0.123, z, 0.217, 0.048, 0.23, 0x737978, angle);
    if (j === count) continue;
    for (const y of [0.279, 1.192])
      member(b, metal, point(j, y), point(j + 1, y), 0.058, 0.057);
    // The diagonal rhythm reverses at the square standards. The two
    // short diagonals meet a vertical rather than extending through it.
    for (const u of [0.085, 0.29, 0.5, 0.71, 0.915]) {
      const lo = Math.max(0, u - 0.183),
        hi = Math.min(1, u + 0.183),
        rise = j % 2 ? 1 : -1;
      const end = (k: number) => point(j + k, 0.7355 + rise * (k - u) * 2.493);
      member(b, metal, end(lo), end(hi), 0.033, 0.037);
    }
  }
  b.walls.between(-0.4, 3.18).add(a, c, 0.042, false);
}

export function trough(b: Build, [x, z]: [number, number], yaw: number) {
  const h = ringGrade(x, z) ?? 0;
  b.box(x, h + 0.553, z, 0.81, 0.932, 0.651, graphite, yaw);
  b.box(x, h + 1.022, z, 0.714, 0.021, 0.576, 0x523f30, yaw);
  b.walls.below(h + 1.04).add([x, z], [x, z], 0.328);
}

export function lamp(
  b: Build,
  m: MeshStandardMaterial,
  x: number,
  z: number,
  a: number,
) {
  const y = ringGrade(x, z) ?? 0,
    c = Math.cos(a),
    s = Math.sin(a);
  const p = (u: number, h: number, v: number) => [
    x + c * u + s * v,
    y + h,
    z - s * u + c * v,
  ];
  b.box(x, y + 0.127, z, 0.297, 0.251, 0.299, 0x9c978b, a);
  // Swept elbow shares rings with the tapering post. The base is hidden
  // in the footing and the other end slips into the head.
  const path = [
    [0, 0.231, 0.084],
    [0, 7.02, 0.065],
    [0.111, 7.523, 0.061],
    [0.388, 7.948, 0.057],
    [0.81, 8.222, 0.049],
    [1.411, 8.456, 0.045],
    [2.491, 8.741, 0.044],
  ];
  const vertices: number[][] = [],
    index: number[] = [];
  for (let i = 0; i < path.length; i++) {
    const [u, h, r] = path[i],
      q = path[i - 1] ?? path[i],
      w = path[i + 1] ?? path[i];
    const tilt = Math.atan2(w[0] - q[0], w[1] - q[1]);
    for (let k = 0; k < 8; k++) {
      const e = k * PI * 0.25,
        f = r * Math.cos(e);
      vertices.push(
        p(u + f * Math.cos(tilt), h - f * Math.sin(tilt), r * Math.sin(e)),
      );
      if (i) {
        const j = i * 8 + k,
          l = i * 8 + ((k + 1) % 8);
        index.push(j - 8, j, l, l, l - 8, j - 8);
      }
    }
  }
  b.face(
    vertices,
    m,
    vertices.map(([x, y]) => [x, y]),
    index,
  );
  const [X, H, Z] = p(2.76, 8.811, 0);
  b.box(X, H, Z, 0.813, 0.135, 0.32, 0x606969, a, 0, 0.161);
  b.box(X, H - 0.064, Z, 0.694, 0.046, 0.26, 0xd4d4cb, a, 0, 0.161);
  b.walls.below(y + 8.88).add([x, z], [x, z], 0.084);
}

function grate(b: Build, x: number, z: number, yaw: number) {
  const h = ringGrade(x, z)!,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  b.box(x, h + 0.025, z, 0.479, 0.019, 0.629, 0x534d48, yaw);
  for (const v of [-0.239, -0.16, -0.08, 0, 0.08, 0.16, 0.239]) {
    b.box(x + s * v, h + 0.037, z + c * v, 0.377, 0.006, 0.043, 0x242628, yaw);
  }
  b.box(x, h + 0.042, z, 0.025, 0.009, 0.581, 0x625d52, yaw);
}

export function avenueHardware(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  east: [number, number][],
  corner: number[][],
  outer: [number, number][],
) {
  const metal = t.zinc.clone();
  metal.color.set(steel);
  const route = [...east, ...corner, ...outer];
  // Dark square planters are visible at the break in each railing run,
  // including the break opposite the shelter and the entrance forecourt.
  for (const stops of [
    [
      -165.983, -157.438, -145.223, -132.416, -119.769, -106.93, -94.823,
      -82.276, -69.774, -57.282, -44.827, -38.442,
    ],
    [-14.321, -4.847, 5.997, 17.694],
  ]) {
    function station(z: number): [number, number] {
      const [x] = atZ(route, z);
      return [x + 0.436, z];
    }
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1],
        c = stops[i];
      grille(
        b,
        metal,
        station(a + 0.472),
        station(c - 0.475),
        Math.round((c - a - 0.947) / 2.346),
      );
      if (i < stops.length - 1)
        trough(
          b,
          station(c),
          Math.atan2(station(c + 0.5)[0] - station(c - 0.5)[0], 1),
        );
    }
  }
  for (const [x, z, a] of [
    [270.243, -158.421, 0.09],
    [272.174, -136.551, 0.112],
    [276.932, -98.151, 0.169],
    [281.603, -76.761, 0.21],
    [286.131, -51.242, 0.24],
    [294.577, -28.084, 0.251],
    [286.98, -163.36, 3.224],
    [290.486, -126.26, 3.279],
    [294.2, -102.54, 3.311],
    [299.719, -78.002, 3.353],
    [305.357, -41.041, 3.396],
    [318.806, 9.052, 3.432],
  ])
    lamp(b, metal, x, z, a);
  for (const [x, z, a] of [
    [274.202, -157.121, 0.102],
    [279.963, -107.249, 0.185],
    [284.501, -82.224, 0.209],
    [286.953, -68.81, 0.208],
    [290.083, -55.547, 0.224],
    [308.215, -27.188, 0.258],
    [310.318, -19.995, 0.263],
  ])
    grate(b, x, z, a);
  // Drop-off sign just off the line of the central Davis doors. The
  // parking stencil is also visible before the driver reaches the stop.
  const x = 278.323,
    z = -114.203,
    h = ringGrade(x, z)!;
  b.box(x, h + 1.231, z, 0.044, 2.456, 0.046, 0xb5b8b1, 0.157);
  b.box(x, h + 2.19, z, 0.048, 0.64, 0.436, 0xd3d6cc, 0.157);
  const sign = (u: number, v: number) => [
    x + 0.031 + Math.sin(0.157) * u,
    h + 2.197 + v,
    z - 0.005 + Math.cos(0.157) * u,
  ];
  b.face(
    [
      sign(0.183, -0.18),
      sign(-0.183, -0.18),
      sign(-0.183, 0.18),
      sign(0.183, 0.18),
    ],
    p.stencil,
    [
      [0, 0],
      [0.5, 0],
      [0.5, 0.5],
      [0, 0.5],
    ],
  );
  for (const X of [
    262.81, 263.881, 264.947, 266.024, 267.073, 268.143, 269.214,
  ]) {
    const Z = -106.866,
      H = ringGrade(X, Z) ?? 0;
    for (const side of [-1, 1])
      b.box(X, H + 0.45, Z + 0.409 * side, 0.041, 0.837, 0.04, steel);
    b.box(X, H + 0.868, Z, 0.044, 0.045, 0.861, steel);
    b.walls.below(H + 0.9).add([X, Z - 0.41], [X, Z + 0.41], 0.028);
  }
  b.walls.below(h + 2.52).add([x, z], [x, z], 0.04);
  // Concrete cubes either side of the mouth of the main walk.
  for (const [x, z] of [
    [273.237, -122.269],
    [275.44, -106.481],
  ]) {
    const y = ringGrade(x, z)!;
    b.box(x, y + 0.431, z, 0.918, 0.812, 0.893, 0xa79477, 0.143);
    b.box(x, y + 0.844, z, 0.785, 0.036, 0.764, 0x473d32, 0.143);
    b.walls.below(y + 0.87).add([x, z], [x, z], 0.46);
  }
}
