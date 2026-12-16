import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { hFrame } from "./hallman-floor.ts";
import { columbia, exitSouth, passage } from "./health-levels.ts";

// Sections across the walk under Hallman South. The inside pair are the
// pavement edges. The retaining walls sit just inside those lines until
// the brickwork ends at the glazed bridge. The final rows meet the flat
// path junction above the PAC service drive.
// The survey drops almost three metres from the Health Expansion to
// 1653. The west bank tapers before the PAC pool approach. The central
// pair trace the walk and the recessed porch in front of 0602. The low
// points on either side are concealed beneath the basement slabs.
const low = passage - 0.34;
const under = [
  // z, west lawn edge, west bank, walk left, walk right, walk height,
  // west floor, east floor, east bank
  [-307.24, -47.54, 0, -25.533, -18.955, 0, 0, 0, 0],
  [-303.54, -47.54, 0, -25.533, -18.955, -1.061, 0, 0, 0],
  [-300.07, -47.54, 0, -25.533, -18.955, exitSouth, 0, 0, 0],
  [-299.73, -47.54, 0, -25.533, -18.955, exitSouth, 0, 0, 0],
  [-297.17, -47.54, 0, -25.313, -21.642, exitSouth, -0.24, -0.36, 0],
  [-294.65, -47.54, -0.073, -25.218, -21.537, -1.118, -0.51, -0.52, 0],
  [-290.01, -47.54, -0.172, -25.124, -21.465, -1.552, -0.88, low, -0.08],
  [-288.83, -47.54, -0.21, -25.098, -21.392, -1.673, -0.92, low, -0.18],
  [-281.04, -47.54, -0.657, -24.891, -21.181, -2.274, -1.58, low, -0.88],
  [-277.54, -47.54, -1.527, -24.782, -21.079, -2.521, low, low, -1.496],
  [-275.07, -47.54, -1.684, -24.724, -21.018, -2.764, low, low, -1.563],
  [-273.632, -47.54, -1.872, -24.677, -20.973, passage, low, low, -1.822],
  [-272.17, -45.799, -2.116, -24.635, -20.917, passage, low, low, -1.84],
  [-269.49, -42.935, -2.46, -24.572, -20.841, passage, low, -2.962, -1.832],
  [-267.741, -41.086, -1.874, -24.437, -20.541, passage, low, -2.904, -1.732],
  [-267.23, -40.514, -1.712, -24.35, -20.411, -2.691, -2.991, -2.681, -1.474],
  [-264.48, -37.664, -0.931, -23.672, -19.342, -1.469, -1.69, -1.478, -0.919],
  [-262.729, -35.794, -0.462, -23.306, -19.149, -0.687, -0.748, -0.665, -0.463],
  [-261.19, -34.148, 0, -23.09, -18.84, 0, 0, 0, 0],
];
// The grass strip below rooms 1686 and 1682 slopes down toward the
// sidewalk. Leave the asphalt of Columbia Street at its current height.
const north = [
  [-370.01, -60.4, -31.99, -15.24, -10.42, -7.54, 0],
  [-365.55, -60.4, -31.97, -15.27, -10.42, -7.54, 0.623],
  [-362.69, -60.4, -31.99, -15.3, -10.46, -7.54, columbia],
  [-359.266, -60.4, -31.87, -15.312, -10.47, -7.54, columbia],
  [-358.02, -60.4, -31.83, -15.32, -10.49, -7.54, columbia],
  [-357.897, -60.4, -31.83, -15.32, -10.49, -7.54, 1.276],
  [-355.46, -60.4, -31.83, -15.32, -10.49, -7.54, 0.789],
  [-352.34, -60.4, -31.83, -15.32, -10.49, -7.54, 0.376],
  [-350.19, -60.4, -31.83, -15.32, -10.49, -7.54, 0],
  [-348.967, -60.4, -31.83, -15.32, -10.49, -7.54, 0],
  [-348.701, -60.4, -31.83, -15.32, -10.49, -7.54, 0],
];
const stations = (q: number[][]) =>
  q === north
    ? q.map(([z, l, a, c, d, r, y]) => {
        // Hide the high edge under the north wall's footprint. The two
        // exposed banks continue down past the building's corners.
        // The walk along the east edge of EXP returns to the flush
        // 1816 threshold. Keep the steep crossfall under the stair wall.
        const lane =
          z <= -359
            ? y
            : z <= -358
              ? 1.236
              : z <= -357
                ? 1.231
                : z <= -355
                  ? 1.148
                  : z <= -352
                    ? 1.073
                    : z <= -348.9
                      ? 1.031
                      : 0;
        const tail =
          z <= -359
            ? y
            : z <= -358
              ? 0.71
              : z <= -357
                ? 0.63
                : z <= -355
                  ? 0.35
                  : 0;
        const below = z > -358 ? Math.max(0, y - 0.759) : y;
        return [
          [l, z, 0],
          [-57.97, z, 0.57 * y],
          [-57.71, z, 0.59 * below],
          [-54.59, z, 0.78 * below],
          [a, z, below],
          [-25.494, z, below],
          [-25.206, z, y],
          [-18.404, z, y],
          [-18.284, z, lane],
          [-16.122, z, lane],
          [c, z, tail],
          [-14.525, z, z <= -358.14 ? 0.62 * tail : 0],
          // The roadway indents into the south walk for the old bus
          // stop. The last bank falls before its tapered return, while
          // Stair D stays up at the original 1816 landing height.
          [-13.44, z, z <= -362.69 || z > -358.14 ? 0 : 0.499 * tail],
          [d, z, z <= -362.69 || z > -358.14 ? 0 : 0.36 * tail],
          [r, z, 0],
        ];
      })
    : q.map(([z, l, bank, a, c, y, west, east, grass]) => {
        const porch = z >= -272.17 && z <= -267.741;
        // PAC continues past its lawn cut. The left edge stays 40 cm clear
        // of the last triangular bank all the way to the gathering path.
        const leftBank = Math.max(-41.034, l + 0.296 * (-30.921 - l));
        const foot = l + 0.73 * (-30.921 - l);
        // The western wall of the lower L wing retains the raised walk.
        // Keep its drop inside the wall, clear of the slate in 0608.
        const basement = z >= -290.01 && z <= -269.49;
        const wallX =
          (-21.769 - hFrame.local(0, z)[0]) / Math.cos(hFrame.angle);
        const curb = basement ? wallX - 0.072 : c;
        return [
          [l, z, 0],
          [leftBank, z, bank],
          [foot, z, west],
          [-30.921, z, west],
          [-25.84, z, porch ? passage - 0.062 : west],
          [a, z, y],
          [curb, z, y],
          [
            basement ? wallX : z <= -299.73 ? -18.807 : c + 0.465,
            z,
            z <= -299.73 ? 0.42 * y : east,
          ],
          [-10.47, z, east],
          [0.411, z, east],
          [3.143, z, grass],
          [5.933, z, 0],
        ];
      });
const upper = stations(north),
  lower = stations(under);
export const hallmanCut = [
  ...lower.map((r) => [r.at(-1)![0], r[0][1]]),
  ...lower
    .slice()
    .reverse()
    .map((r) => [r[0][0], r[0][1]]),
];
export function healthPath(
  type: string,
  path: string | (number[] | undefined)[] | (string | number[] | undefined)[],
  i: number,
) {
  if (type !== "footway") return false;
  const [[x], [u, v]] = [path[i - 1], path[i]] as any;
  return (
    (x === -20.99 && u === -21.87 && v === -299.52) ||
    (x === -21.58 && v === -358.04) ||
    (x === -13.88 && u === -19.23)
  );
}

function onTriangle(
  p: number[],
  q: number[],
  r: number[],
  x: number,
  z: number,
) {
  const a = q[0] - p[0],
    b = q[1] - p[1],
    c = r[0] - p[0],
    d = r[1] - p[1],
    det = a * d - b * c;
  const u = ((x - p[0]) * d - (z - p[1]) * c) / det,
    v = ((z - p[1]) * a - (x - p[0]) * b) / det;
  if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
    return p[2] + u * (q[2] - p[2]) + v * (r[2] - p[2]);
}

export function healthGrade(x: number, z: number) {
  if (x < -60.4 || x > 5.933 || z < -370.01 || z > -261.19) return;
  const rows = z < -348.7 ? upper : lower;
  if (rows === lower && (x < -47.54 || x > 5.933 || z < -307.24)) return;
  for (let i = 1; i < rows.length; i++) {
    const n = rows[i - 1],
      s = rows[i];
    if (z < n[0][1] || z > s[0][1]) continue;
    for (let j = 1; j < n.length; j++) {
      const y =
        onTriangle(n[j - 1], s[j], n[j], x, z) ??
        onTriangle(n[j - 1], s[j - 1], s[j], x, z);
      if (y !== undefined) return y;
    }
    break;
  }
}
export function healthGrounds(
  b: Build,
  t: Record<string, MeshStandardMaterial>,
) {
  const up = (p: number[], offset = 0): [number, number, number] => [
    p[0],
    p[2] + offset,
    p[1],
  ];
  for (const rows of [upper, lower]) {
    for (let i = 1; i < rows.length; i++) {
      const n = rows[i - 1],
        s = rows[i];
      for (let j = 1; j < n.length; j++) {
        if (rows === upper && i <= 2 && j >= 10 && j <= 12) {
          const ring = [n[j - 1], s[j - 1], s[j], n[j]];
          b.face(
            ring.map((p) => up(p, 0.004)),
            t.court,
            ring,
          );
          continue;
        }
        const paved =
          rows === upper
            ? (j >= 5 && j <= 9 && i <= 4) || (j === 9 && i < upper.length - 1)
            : j === 6;
        const apron =
          (rows === upper && i === 4 && j >= 6) || (rows === lower && i <= 3);
        const ring = [n[j - 1], s[j - 1], s[j], n[j]];
        b.face(
          ring.map((p) => up(p, apron ? -0.024 : paved ? 0.004 : -0.014)),
          paved ? t.court : t.grass,
          ring,
        );
        if (!paved || apron) continue;
        const k =
          rows === upper
            ? j === 7
              ? 5
              : j === 6 || j === 8
                ? 1
                : j === 9
                  ? 2
                  : 5
            : 5;
        for (let m = 0; m < k; m++) {
          const p = up(n[j - 1], 0.006),
            q = up(n[j], 0.006);
          const u = (m + 0.5) / k;
          if (m === 0)
            b.line([p[0], p[2]], [q[0], q[2]], p[1], 0.019, 0.008, 0x8c8b83);
          if (rows === upper && i === 2) continue;
          const v = up(s[j - 1]),
            w = up(s[j]);
          b.tube(
            [p[0] + (q[0] - p[0]) * u, p[1], p[2]],
            [v[0] + (w[0] - v[0]) * u, v[1] + 0.006, v[2]],
            0.009,
            0x999891,
          );
        }
      }
    }
  }
  b.floor(
    [
      [-23.09, -261.2],
      [-18.84, -261.2],
      [-18.837, -260.73],
      [-23.087, -260.73],
    ],
    0.019,
    t.court,
  );
}
