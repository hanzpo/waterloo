import type { Build } from "./build.ts";
import type { Edge } from "./types.ts";
import type { MeshStandardMaterial } from "three";
// The mapped stormwater pond beside platform 4. Keep these survey points
// in campus.json water order so the dry bank ends at the exact water edge.
// Walking grades are 18 mm above the textured terrain.
export const pondLevel = -0.971;
const inset = 0.018;
// prettier-ignore
const shore = [
  [324.64,-161.66],[327.56,-157.3],[326.3,-152.84],[329.61,-148.29],
  [326.62,-135.52],[330.92,-110.64],[336.84,-109.86],[337.13,-114.79],
  [339.65,-117.88],[340.52,-123.99],[341.76,-127.46],[341.36,-138.79],
  [340.57,-154.67],[340.56,-160.47],[330.36,-163.87],
].map(([x,z]) => [x, pondLevel + inset, z]);

// Follow the retaining banks from the platform corner down the west
// side, across the low sill and back along the steep eastern bank.
// Each pair ties one perimeter vertex to a shoreline vertex.
// prettier-ignore
const sections = [
  [0,0],[1,0],[1,1],[2,1],[2,2],[2,3],[3,3],[3,4],[4,4],[4,5],[5,5],
  [6,5],[6,6],[7,6],[8,6],[8,7],[8,8],[9,8],[9,9],[9,10],[9,11],
  [10,11],[10,12],[11,12],[11,13],[12,13],[13,13],[14,13],
  [14,14],[15,14],[15,0],[0,0],
];

export function stationBasin(
  transects: { z: number; points: Edge }[] | { z: number; points: any }[],
) {
  const rows = transects.filter(({ z }) => z >= -166.27 && z <= -109.47);
  const at = ({ z, points }: { z?: number; points?: any[] }, i: number) => [
    ...points![i],
    z,
  ];
  const rim = [
    ...rows.map((r) => at(r, 7)),
    at(rows.at(-1)!, 8),
    at(rows.at(-1)!, 9),
    ...rows
      .slice()
      .reverse()
      .map((r) => at(r, 10)),
    at(rows[0], 9),
    at(rows[0], 8),
  ];
  const faces = sections.slice(1).map(([i, j], n) => {
    const [l, r] = sections[n];
    return [rim[l], l === i ? shore[j] : rim[i], shore[r]];
  });
  function grade(x: number, z: number) {
    for (const [a, b, c] of faces) {
      const u = b[0] - a[0],
        v = b[2] - a[2],
        w = c[0] - a[0],
        h = c[2] - a[2];
      const d = v * w - u * h,
        f = (z - a[2]) * w - (x - a[0]) * h,
        g = (x - a[0]) * v - (z - a[2]) * u;
      if (f >= -1e-8 && g >= -1e-8 && f + g <= d + 1e-8)
        return a[1] + ((b[1] - a[1]) * f + (c[1] - a[1]) * g) / d;
    }
  }
  function draw(
    b: Build | { floor?: (p: any, h: any, m: any) => void; face: any },
    t: Record<string, MeshStandardMaterial>,
  ) {
    const patch = (p: Edge, m: MeshStandardMaterial) =>
      b.face(
        p.map(([x, y, z]: any) => [x, y - inset, z]),
        m,
        p.map(([x, , z]: any) => [x, z]),
        (p.length as any) === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3],
      );
    // Exposed gravel follows the same planes as the earthen upper bank.
    const toe = (a: any, c: number[]) =>
      a.map((q: number, i: number) => q + (c[i] - q) * 0.86);
    for (const [a, m, c] of faces) {
      const e = toe(a, c);
      if (m[1] === pondLevel + inset) {
        const d = toe(a, m);
        patch([a as any, d, e] as any, t.humus);
        patch([d, m as any, c as any, e], t.streambed);
      } else {
        const d = toe(m, c);
        patch([a as any, m as any, d, e], t.humus);
        patch([d, c as any, e] as any, t.streambed);
      }
    }
  }
  return { grade, draw };
}
