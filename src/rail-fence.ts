import type { WallEdge, Walls } from "./motion.ts";
import type { railLine } from "./rail.ts";
import { crossings, eastGrade } from "./east-grade.ts";
import { universitySites } from "./university-rail.ts";
import { lakeCrossings, lakeRailY } from "./park-rail.ts";
import { parkCrossings } from "./ion-park.ts";
import { parkWalls } from "./park-walls.ts";
import { waterSpan } from "./park-corridor.ts";
import { crossingFrame } from "./track-crossings.ts";

// Fill each outer side of the right of way with fence where nothing was
// placed by hand. Hand-placed fences and bridge railings stay as they are.
const offset = 3.16;
const fenceTops = [1.33, 1.382, 1.66];
const step = 1;
const shortest = 6;
const spacing = 6;
const halfWidth: Record<string, number> = {
  secondary: 6,
  tertiary: 6,
  tertiary_link: 4,
  residential: 4,
  unclassified: 4,
  service: 3.5,
};

function cross(a: number[], b: number[], c: number[], d: number[]) {
  const rx = b[0] - a[0],
    rz = b[1] - a[1],
    sx = d[0] - c[0],
    sz = d[1] - c[1];
  const den = rx * sz - rz * sx;
  if (Math.abs(den) < 1e-9) return null;
  const qx = c[0] - a[0],
    qz = c[1] - a[1];
  const t = (qx * sz - qz * sx) / den,
    u = (qx * rz - qz * rx) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  const sine = Math.abs(den) / (Math.hypot(rx, rz) * Math.hypot(sx, sz));
  return { t, sine };
}

function barriers(walls: Walls) {
  const found = new Set<WallEdge>();
  for (const cell of walls.cells.values())
    for (const s of cell) if (fenceTops.includes(s.top!)) found.add(s);
  const list = [...found].map((s) => [
    [s.x, s.z],
    [s.x + s.dx, s.z + s.dz],
  ]);
  for (const [, , , , chains] of parkWalls)
    for (const chain of chains as number[][])
      for (let i = 2; i < chain.length; i += 2)
        list.push([
          [chain[i - 2], chain[i - 1]],
          [chain[i], chain[i + 1]],
        ]);
  return list;
}

export function railFenceRuns(
  lines: ReturnType<typeof railLine>[],
  walls: Walls,
  paths: [string, number[][]][],
) {
  const sites = [
    ...crossings,
    ...universitySites,
    ...lakeCrossings,
    ...parkCrossings,
  ].map((site) => ({ site, local: crossingFrame(site as number[]).local }));
  const fixed = barriers(walls);
  const ends = fixed.flat();
  const runs: number[][][] = [];
  for (const [side, line] of [
    [-1, lines[0]],
    [1, lines[1]],
  ] satisfies [number, ReturnType<typeof railLine>][]) {
    const samples: {
      d: number;
      bed: number;
      rail: number[];
      at: number[];
      reach: number[];
      from: number[];
      open: boolean;
    }[] = [];
    for (let d = 0; d <= line.length; d += step) {
      const p = line.sample(d);
      const t = line.sample(d + 0.5).sub(line.sample(d - 0.5));
      const n = Math.hypot(t.x, t.z);
      const ox = (side * t.z) / n,
        oz = (-side * t.x) / n;
      samples.push({
        d,
        bed: p.y,
        rail: [p.x, p.z],
        at: [p.x + ox * offset, p.z + oz * offset],
        reach: [p.x + ox * 14, p.z + oz * 14],
        from: [p.x + ox * 1.9, p.z + oz * 1.9],
        open: true,
      });
    }
    const chunks: {
      part: {
        d: number;
        bed: number;
        rail: number[];
        at: number[];
        reach: number[];
        from: number[];
        open: boolean;
      }[];
      inside: (value0: number[][]) => boolean;
      near: number[][][];
    }[] = [];
    for (let i = 0; i < samples.length; i += 32) {
      const part = samples.slice(i, i + 33);
      const xs = part.flatMap((s) => [s.rail[0], s.reach[0]]),
        zs = part.flatMap((s) => [s.rail[1], s.reach[1]]);
      const box = [
        Math.min(...xs) - 1,
        Math.min(...zs) - 1,
        Math.max(...xs) + 1,
        Math.max(...zs) + 1,
      ];
      const inside = ([a, b]: number[][]) =>
        Math.max(a[0], b[0]) >= box[0] &&
        Math.min(a[0], b[0]) <= box[2] &&
        Math.max(a[1], b[1]) >= box[1] &&
        Math.min(a[1], b[1]) <= box[3];
      chunks.push({ part, inside, near: fixed.filter(inside) });
    }
    const gaps: number[][] = [];
    for (const { part, inside, near } of chunks) {
      for (const s of part) {
        const [x, z] = s.at;
        if (
          (x > 600 && z > waterSpan[0] && z < waterSpan[1]) ||
          sites.some(({ site, local }) => {
            const [u, v] = local(x, z);
            return (
              Math.abs(u) < (site[4] as number) / 2 + 4 &&
              Math.abs(v) < (site[3] as number) / 2 + 1.2
            );
          }) ||
          near.some(([a, b]: number[][]) => cross(s.from, s.reach, a, b))
        )
          s.open = false;
      }
      for (const [kind, path] of paths)
        for (let i = 1; i < path.length; i++) {
          if (!inside([path[i - 1], path[i]])) continue;
          for (let j = 1; j < part.length; j++) {
            const hit = cross(part[j - 1].at, part[j].at, path[i - 1], path[i]);
            if (!hit) continue;
            const half = halfWidth[kind] ?? 1.6;
            gaps.push([
              part[j - 1].d + step * hit.t,
              half / Math.max(0.3, hit.sine) + 1,
            ]);
          }
        }
    }
    for (const s of samples)
      if (gaps.some(([d, gap]) => Math.abs(s.d - d) < gap)) s.open = false;
    let run: {
      d: number;
      bed: number;
      rail: number[];
      at: number[];
      reach: number[];
      from: number[];
      open: boolean;
    }[] = [];
    const close = () => {
      if (run.length && run.at(-1)!.d - run[0].d >= shortest) {
        const keep = run.filter(
          (s, i) =>
            i === 0 ||
            i === run.length - 1 ||
            Math.round(s.d - run[0].d) % spacing === 0,
        );
        runs.push(
          keep.map(({ at, bed }, i) => {
            const end =
              (i === 0 || i === keep.length - 1) &&
              ends.find(([u, v]) => Math.hypot(u - at[0], v - at[1]) < 1.5);
            const [x, z] = end || at;
            const ground = eastGrade(x, z) ?? lakeRailY(z) ?? bed;
            return [x, z, Math.min(bed + 0.6, Math.max(bed - 1.2, ground))];
          }),
        );
      }
      run = [];
    };
    for (const s of samples) {
      if (s.open) run.push(s);
      else close();
    }
    close();
  }
  return runs;
}
