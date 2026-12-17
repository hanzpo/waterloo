import type { Build } from "./build.ts";
import type { railLine } from "./rail.ts";
import type { MeshStandardMaterial } from "three";
import {
  eastGrade,
  crossings,
  bevel,
  tutteCrossing,
  rampCrossing,
  plazaCrossing,
  e5Crossing,
} from "./east-grade.ts";
import { lakeCrossings, lakeRailY } from "./park-rail.ts";
import { point } from "./island.ts";
import {
  universitySites,
  university,
  plazaSouth,
  roadTaper,
} from "./university-rail.ts";

// The crossing is not normal to the track. The saw cuts, tapers and outer
// edges are square to the walk. Only the flangeways follow the rails.
export function crossingFrame([x, z, a, , , , skew = 0]: number[]) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return {
    at: (u: number, v: number): [number, number] => [
      (x as number) + u * c + (v + (skew as number) * u) * s,
      (z as number) - u * s + (v + (skew as number) * u) * c,
    ],
    local(X: number, Z: number): [number, number] {
      const u = (X - (x as number)) * c - (Z - (z as number)) * s;
      return [
        u,
        (X - (x as number)) * s +
          (Z - (z as number)) * c -
          (skew as number) * u,
      ];
    },
  };
}

function railEdge(
  line: ReturnType<typeof railLine>,
  local: (X: number, Z: number) => [number, number],
  v: number,
  k: number,
) {
  let lo = line.station - 101,
    hi = line.length;
  let u!: number;
  for (let i = 0; i < 20; i++) {
    const d = (lo + hi) * 0.5;
    const p = line.sample(d);
    const t = line.sample(d + 0.14).sub(line.sample(d - 0.14));
    const h = k / Math.hypot(t.x, t.z);
    const q = local(p.x + h * t.z, p.z - h * t.x);
    u = q[0];
    if (q[1] < v) lo = d;
    else hi = d;
  }
  return u;
}

export function crossingDecks(
  world: Build,
  lines: ReturnType<typeof railLine>[],
  t: Record<string, MeshStandardMaterial>,
) {
  const groove = t.painted.clone();
  groove.color.set(0x342e29);
  groove.roughness = 0.89;
  const paving = t.stone;
  const red = paving.clone();
  red.color.set(0xb95e53);
  const iron = 0x704d34;
  for (const site of [...crossings, ...universitySites, ...lakeCrossings]) {
    const [x, z, theta, width, span] = site as number[];
    const { at, local } = crossingFrame(site as number[]);
    const base =
      lakeRailY(z as number) ?? eastGrade(x as number, z as number) ?? 0;
    const b = world.raised(base);
    const u = (span as number) / 2,
      v = (width as number) / 2;
    const slab = (ring: number[][], m = paving) => {
      const p = ring.map(([x, z, h]) => {
        const [X, Z] = at(x, z);
        return [
          X,
          h +
            (universitySites.includes(site)
              ? (eastGrade(X, Z) ?? 0) - base
              : 0),
          Z,
        ];
      });
      b.face(
        p,
        m,
        p.map(([x, y, z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    };
    const top = 0.132,
      edge = 0.03;
    const slope = site === university ? roadTaper : bevel;
    const inner = [
      [-u + slope, -v + bevel],
      [u - slope, -v + bevel],
      [u - slope, v - bevel],
      [-u + slope, v - bevel],
    ];
    const outer = [
      [-u, -v],
      [u, -v],
      [u, v],
      [-u, v],
    ];
    if (site === tutteCrossing) {
      // The newer overhead shows two red concrete panels square to their
      // own rail axes. Keep their edges distinct from the grey approaches.
      const cut = [[-u + bevel, -u + bevel]];
      for (const line of lines) {
        for (const k of [-1.49, 1.49])
          cut.push([
            railEdge(line, local, -v + bevel, k),
            railEdge(line, local, v - bevel, k),
          ]);
      }
      cut.push([u - bevel, u - bevel]);
      for (let i = 1; i < cut.length; i++) {
        const [l, L] = cut[i - 1],
          [r, R] = cut[i];
        slab(
          [
            [l, -v + bevel, top],
            [r, -v + bevel, top],
            [R, v - bevel, top],
            [L, v - bevel, top],
          ],
          i % 2 ? paving : red,
        );
      }
    } else if (site === university || site === plazaSouth) {
      // Cast panels are bounded by the track grooves. The shorter table
      // drops along the running line. Subdivide it at the change of grade.
      const seams =
        site === university
          ? [
              -v + bevel,
              -10.302,
              -7.896,
              -4.318,
              -0.886,
              1.596,
              4.837,
              8.462,
              10.199,
              v - bevel,
            ]
          : [-v + bevel, 0, v - bevel];
      const across = [-u + slope, -1.511, 1.439, u - slope];
      for (let j = 1; j < seams.length; j++) {
        for (let i = 1; i < across.length; i++) {
          const l = across[i - 1],
            r = across[i],
            n = seams[j - 1],
            s = seams[j];
          slab([
            [l, n, top],
            [r, n, top],
            [r, s, top],
            [l, s, top],
          ]);
          if (j > 1)
            slab(
              [
                [l, n - 0.015, top + 0.003],
                [r, n - 0.015, top + 0.003],
                [r, n + 0.015, top + 0.003],
                [l, n + 0.015, top + 0.003],
              ],
              groove,
            );
        }
      }
    } else slab(inner.map((p) => [...p, top]));
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      slab([
        [...outer[j], edge],
        [...outer[n], edge],
        [...inner[n], top],
        [...inner[j], top],
      ]);
    }
    for (const line of site === rampCrossing ? [lines[0]] : lines) {
      for (const k of [-0.717, 0.717]) {
        let last!: number[][];
        const n = site === university ? 11 : site === tutteCrossing ? 5 : 2;
        for (let i = 0; i <= n; i++) {
          const q = ((i / n) * 2 - 1) * v;
          const left = railEdge(line, local, q, k - 0.105),
            right = railEdge(line, local, q, k + 0.105);
          const next: number[][] = [
            [left, q, 0.141],
            [right, q, 0.141],
          ];
          if (last) slab([last[0], last[1], next[1], next[0]], groove);
          last = next;
        }
      }
    }
    if (
      site === e5Crossing ||
      site === plazaCrossing ||
      lakeCrossings.includes(site as number[])
    ) {
      for (const s of [-1, 1]) {
        const [x, z] = at(s * (u - 0.862), 0);
        b.box(
          x,
          0.139,
          z,
          0.588,
          0.008,
          (width as number) - 0.949,
          0x8d604a,
          theta,
        );
        for (const k of [-0.27, 0.27]) {
          const [x, z] = at(s * (u - 0.862) + k, 0);
          b.box(
            x,
            0.147,
            z,
            0.016,
            0.008,
            (width as number) - 0.969,
            iron,
            theta,
          );
        }
      }
    }
    if (site === tutteCrossing) {
      // Dark tactile rectangles on both sides of the island walk, beyond
      // the track grooves. Keep the pedestrian route open at each end.
      for (const q of [-5.834, 5.398])
        for (const side of [-1, 1]) {
          const [X, Z] = at(side * 1.518, q);
          b.box(X, 0.139, Z, 0.77, 0.012, 2.612, 0x785849, theta);
        }
      const [X, Z] = at(0.05, 5.911);
      b.box(X, 0.138, Z, 1.324, 0.011, 0.42, 0xd4ac49, theta);
      b.floor(
        [
          at(-1.792, v - 0.07),
          at(1.756, v - 0.07),
          point(-0.44, 2.04),
          point(-0.44, -2.04),
        ],
        0.034,
        t.path,
      );
    }
    if (site === rampCrossing) {
      b.floor(
        [
          at(u - 0.08, -v),
          at(u + 2.907, -v),
          at(u + 2.907, v),
          at(u - 0.08, v),
        ],
        0.036,
        t.path,
      );
    }
  }
}
