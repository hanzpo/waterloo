import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import type { ringPaving } from "./ring-paving.ts";
import { avenueReplaces } from "./university-east.ts";
import { textures as t } from "./build.ts";
import { railPoint as at, railPosition, railYaw } from "./university-rail.ts";
import { interpolate } from "./ring-paving.ts";
import { universityRoad } from "./university-avenue.ts";
import { plazaBend } from "./ring-bend.ts";

// The two rails cross both University and the south access to the
// shops. Remove only the surveyed stretches of the original ways.
// The longer west pavements continue under the bridge to Seagram.
const links = new Set([
  "398.62,180.79",
  "386.9,174.89",
  "378.5,178.32",
  "392.62,230.79",
  "412.3,232.41",
  "421.2,242.51",
  "418.7,239.66",
  "427.1,249.19",
  "415.72,219.09",
  "383.62,229.59",
]);

// Replace the map trees standing on the trail with the smaller crowns
// between the two strips of paving. Sizes follow the LiDAR canopy.
export function trailPlanting(data: Campus) {
  const along = (x: number, z: number) => {
    const [r, s] = railPosition(x, z);
    return r > -24 && r < 0 && s >= -121.5 && s < 34;
  };
  data.lights = data.lights.filter(([x, z]) => !along(x, z));
  data.trees = data.trees.filter(([x, z]) => !along(x, z));
  for (const [r, s, k, size, a] of [
    [-15.324, -114.088, 0, 0.276, 1.077],
    [-15.577, -98.869, 1, 0.301, 3.217],
    [-16.187, -81.508, 0, 0.593, 0.277],
    [-15.221, -62.247, 0, 0.328, 2.448],
    [-15.603, -46.825, 0, 0.316, 0.383],
    [-16.073, -34.261, 0, 0.445, -0.981],
    [-16.423, -29.632, 1, 0.416, 1.264],
    [-16.797, -21.829, 0, 0.614, 0.113],
    [-15.833, 10.831, 0, 0.359, 1.914],
    [-18.891, 23.198, 0, 0.759, 1.716],
    [19.164, 15.977, 0, 0.807, 2.491],
    [29.973, 28.054, 2, 0.52, 2.162],
    [15.462, 80.493, 2, 0.656, 1.843],
    [-34.486, -9.402, 2, 0.754, -1.04],
  ])
    data.trees.push([...at(r, s), k, size, a]);
}
export function southTrailReplaces(
  type: string,
  path:
    | number[][]
    | string
    | (number[] | undefined)[]
    | (string | number[] | undefined)[],
  i: number,
) {
  if (avenueReplaces(type, path, i)) return true;
  const [x, z] = path[0] as number[];
  if (type === "secondary") {
    return (
      (x === 470.71 && path[1]![0] === 460.31 && i <= 7) ||
      (x === 291.4 && i >= 2)
    );
  }
  if (type === "cycleway") {
    if (x === 335.26 || (x === 428.8 && i <= 2)) return true;
    if ((x === 475.36 && i <= 6) || (x === 291.4 && i >= 2 && i <= 6))
      return true;
  }
  if (type === "footway") {
    if (
      (x === 262.58 && i >= 7 && i <= 12) ||
      (x === 477.71 && i >= 4) ||
      (x === 410.74 && i === 1)
    )
      return true;
    if ((x === 355.5 && i === 8) || (x === 316.9 && i >= 3 && i <= 20))
      return true;
  }
  if (type === "unclassified" && x === 298.81 && i >= 9 && i <= 27) return true;
  if (type === "service" && x === 363.29 && z === 135.87) return true;
  if (type === "service" && x === 480.17 && i >= 3) return true;
  return (
    (type === "cycleway" || type === "footway" || type === "path") &&
    links.has(x + "," + z)
  );
}

// Survey drawings use r across the tracks and s increasing towards
// Seagram. Keep drop heights in the third column for the curb profile.
export function alongRail(p: ReturnType<typeof ringPaving>) {
  const path = (rows: number[][]) => rows.map(([r, s]) => at(r, s));
  function curb(rows: number[][], side: number, width?: number) {
    p.curb(
      rows.map(([r, s, y]) => [...at(r, s), y]),
      side,
      width,
    );
  }
  function paint(
    points: number[][],
    width = 0.106,
    material = p.white,
    y = 0.032,
  ) {
    p.stripe(path(points), width, material, y);
  }
  function dashed(
    points: number[][],
    on: number,
    off: number,
    width = 0.111,
    m = p.white,
    height = 0.034,
  ) {
    const pts = path(points);
    let phase = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i];
      const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      for (let d = -phase; d < length; d += on + off) {
        const start = Math.max(0, d),
          end = Math.min(length, d + on);
        if (end - start > 0.014)
          p.line(
            interpolate(a, b, start / length),
            interpolate(a, b, end / length),
            width,
            m,
            height,
          );
      }
      phase = (phase + length) % (on + off);
    }
  }
  return {
    path,
    curb,
    paint,
    dashed,
    slab: (pts: number[][], m = t.road, y = 0.014) => p.slab(path(pts), m, y),
    band: (
      one: number[][],
      two: number[][],
      m: MeshStandardMaterial,
      y: number,
    ) => p.band(path(one), path(two), m, y),
    white: p.white,
    yellow: p.yellow,
  };
}

export function southTrail(b: Build, p: ReturnType<typeof ringPaving>) {
  const tools = alongRail(p);
  const { slab, band, paint } = tools;
  // The former stub used the heading of the last piece under the bridge.
  // Walk the two edges independently where the trail widens at the path.
  const edges = [
    [-120.969, -13.462, -9.738, -11.497],
    [-113.311, -13.441, -9.943, -11.707],
    [-99.006, -13.654, -10.123, -11.868],
    [-77.641, -13.808, -10.47, -12.101],
    [-58.302, -13.694, -10.367, -12.041],
    [-36.945, -13.404, -10.229, -11.858],
    [-22.471, -13.145, -9.944, -11.568],
    [-11.521, -13.063, -9.836, -11.432],
    [-8.98, -13.049, -9.749, -11.389],
    [-5.588, -12.69, -9.511, -11.102],
    [-2.287, -12.343, -9.391, -10.792],
    [0.257, -12.279, -9.111, -10.68],
    [3.358, -12.035, -9.013, -10.55],
    [9.638, -12.035, -8.775, -10.449],
    [22.127, -12.317, -8.881, -10.629],
    [33.655, -12.104, -8.862, -10.449],
    [37.939, -12.27, -8.898, -10.539],
    [39.261, -12.69, -8.927, -10.717],
    [40.991, -13.61, -8.956, -10.919],
    [42.857, -15.249, -8.961, -11.375],
    [44.166, -16.275, -8.814, -11.889],
    [45.605, -17.883, -8.367, -12.767],
  ];
  const edge = (k: number) => edges.map((row) => [row[k], row[0]]);
  // At the north seam the previous section was cut at a constant Z.
  const west = tools.path(edge(1)),
    east = tools.path(edge(2)),
    center = tools.path(edge(3));
  west[0] = [345.228, 70.61];
  east[0] = [348.591, 70.61];
  center[0] = [346.91, 70.61];
  p.band(west, east, t.road, 0.021);
  p.stripe(center.slice(0, 7), 0.08, p.yellow, 0.036);
  p.stripe(center.slice(9, 11), 0.08, p.yellow, 0.036);
  p.stripe(center.slice(12, 16), 0.08, p.yellow, 0.036);
  for (const [r, s, a] of [
    [-11.021, -17.79, 0],
    [-11.702, -69.822, Math.PI],
    [-10.077, 12.76, 0],
    [-11.283, 39.844, Math.PI],
  ])
    p.decal(...at(r, s), railYaw + a, 1.222, 3.145, 3, 0.038);
  // Drainage trench. The lid stops at the pedestrian bridge on either
  // side. The retail wall is set on the higher, eastern lip.
  const toe = [
    [8.702, -108.874, 10.501],
    [8.421, -94.28, 10.171],
    [8.016, -75.039, 10.342],
    [8.121, -54.939, 10.107],
    [8.094, -35.668, 10.542],
    [8.513, -26.103, 10.639],
    [8.62, -17.852, 10.876],
    [8.706, -8.44, 11.106],
    [8.737, -2.411, 10.834],
  ];
  const ditch = (rows: number[][]) => {
    const left = rows.map(([r, s]) => [r, s]),
      right = rows.map(([, s, r]) => [r, s]);
    band(left, right, t.streambed, 0.012);
    band(
      left,
      left.map(([r, s]) => [r - 1.171, s]),
      t.humus,
      0.012,
    );
    band(
      right,
      right.map(([r, s]) => [r + 1.318, s]),
      t.humus,
      0.012,
    );
  };
  ditch(toe);
  ditch([
    [8.659, 5.479, 10.761],
    [8.729, 17.375, 11.224],
    [9.123, 26.031, 11.676],
    [9.236, 34.102, 11.821],
    [9.413, 40.226, 11.927],
  ]);
  // The short footpath runs diagonally from the lowered Ring curb into
  // the staggered south crossing. Its eastern branch is the delivery lane.
  slab(
    [
      [-20.354, -10.269],
      [-19.063, -10.182],
      [-16.361, -9.962],
      [-13.177, -9.923],
      [-12.514, -10.361],
      [-11.517, -4.492],
      [-13.475, -5.96],
      [-17.17, -7.466],
      [-20.334, -7.715],
    ],
    t.path,
    0.042,
  );
  slab(
    [
      [-10.173, -3.672],
      [-9.599, -1.507],
      [-8.241, -0.228],
      [-6.732, -0.201],
      [-6.731, 3.315],
      [-8.088, 3.252],
      [-8.676, 3.675],
      [-9.337, 5.04],
    ],
    t.road,
    0.025,
  );
  slab(
    [
      [7.477, -0.147],
      [11.424, -0.145],
      [12.391, -0.673],
      [13.035, -1.439],
      [13.869, -4.803],
      [16.985, -4.36],
      [17.4, -0.617],
      [19.501, 2.062],
      [25.408, 6.649],
      [41.98, 14.479],
      [39.663, 18.973],
      [23.289, 11.057],
      [17.766, 8.494],
      [15.347, 7.251],
      [13.244, 4.239],
      [11.276, 3.241],
      [7.477, 3.247],
    ],
    t.road,
    0.024,
  );
  slab(
    [
      [-6.951, -0.112],
      [-4.497, -0.11],
      [-4.492, 3.107],
      [-6.953, 3.127],
    ],
    t.stone,
    0.026,
  );
  paint(
    [
      [8.781, 0.068],
      [8.781, 2.946],
    ],
    0.208,
    p.white,
    0.037,
  );
  // The south end bends away from the rails just beyond the zebra.
  const away = [
    [-13.783, 77.506],
    [-13.257, 82.162],
    [-12.978, 87.321],
    [-12.937, 92.69],
    [-12.65, 102.65],
  ];
  p.stripe(tools.path(away), 3.516, t.road, 0.02);
  paint(away.slice(1), 0.082, p.yellow, 0.035);
  p.decal(...at(-12.224, 92.93), railYaw, 1.247, 2.893, 3, 0.038);
  universityRoad(b, p, tools);
  plazaBend(b, p, tools);
}
