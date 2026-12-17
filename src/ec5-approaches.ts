import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { eastGrade } from "./east-grade.ts";
import { axes } from "./plan.ts";
import { ec5Doors } from "./ec5-frame.ts";

// Carry the six thresholds to the existing terminal court. The north
// landing has side rails. The others flare back into the paths so a
// player entering from the side can walk onto the raised apron.
function approach(
  name: string,
  width: number,
  landing: number,
  end: number,
  flare = 0,
  wing = 0.65,
) {
  const { x, z, y, angle } = ec5Doors.find((d) => d.name === name)!;
  const { point, local } = axes(x, z, angle);
  const strips: { v: number; cuts: number[]; verts: number[][] }[] = [];
  const n = Math.ceil((end - landing) / 1.32);
  const outer = width / 2 + flare;
  for (let i = -1; i <= n; i++) {
    const t = Math.max(0, i / n);
    const r = width * 0.5 + t * flare;
    const v = i < 0 ? 0 : landing + t * (end - landing);
    const cuts = wing ? [-r - wing, -r, r, r + wing] : [-r, r];
    const verts = cuts.map((u) => {
      const [x, z] = point(u, v);
      const toe = eastGrade(...point(Math.sign(u) * outer, end));
      const height =
        Math.abs(u) > r ? eastGrade(x, z)! + 0.054 : y + t * (toe! + 0.054 - y);
      return [x, height, z];
    });
    strips.push({ v, cuts, verts });
  }
  return { rail: !wing, local, strips };
}

const aprons = [
  approach("Terminal entrance", 4.34, 1.96, 6.17, 0.82, 0.889),
  approach("East Campus court", 4.38, 1.32, 5.31),
  approach("North exit", 2.17, 1.26, 6.93, 0, 0),
  approach("East service doors", 3.02, 1.18, 4.76, 0.36),
  approach("Loading walk", 2.01, 0.64, 2.8),
  approach("Receiving", 2.24, 0.86, 3.13, 0, 0.392),
];

export function ec5Approach(x: number, z: number) {
  for (const { local, strips } of aprons) {
    const [u, v] = local(x, z);
    if (v < -0.01 || v > strips.at(-1)!.v) continue;
    for (let i = 1; i < strips.length; i++) {
      const a = strips[i - 1],
        b = strips[i];
      if (v > b.v) continue;
      const t = Math.max(0, (v - a.v) / (b.v - a.v));
      const at = (j: number) => a.cuts[j] * (1 - t) + b.cuts[j] * t;
      if (u < at(0)) break;
      // Interpolate on the same diagonal as the paving triangles.
      for (let j = 1; j < a.cuts.length; j++) {
        if (u > at(j)) continue;
        const d = u - a.cuts[j - 1] * (1 - t) - b.cuts[j] * t;
        const p = d > 0 ? a : b;
        return (
          a.verts[j - 1][1] * (1 - t) +
          b.verts[j][1] * t +
          (d * (p.verts[j][1] - p.verts[j - 1][1])) /
            (p.cuts[j] - p.cuts[j - 1])
        );
      }
      break;
    }
  }
  return undefined;
}

export function ec5Paving(b: Build, tx: Record<string, MeshStandardMaterial>) {
  const bottom = ([x, , z]: number[]): [number, number, number] => [
    x,
    eastGrade(x, z)! - 0.06,
    z,
  ];
  const indices = [0, 2, 1, 0, 3, 2];
  const skirt = (a: number[], c: number[]) =>
    b.face(
      [a, c, bottom(c), bottom(a)],
      tx.stone,
      [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ],
      indices,
    );
  for (const { rail, strips } of aprons) {
    for (let i = 1; i < strips.length; i++) {
      const a = strips[i - 1].verts,
        c = strips[i].verts;
      const last = i === strips.length - 1;
      for (let j = 1; j < a.length; j++) {
        const p = [a[j - 1], a[j], c[j], c[j - 1]];
        b.face(
          p,
          tx.path,
          p.map(([x, , z]) => [x, z]),
          indices,
        );
        if (last) skirt(c[j - 1], c[j]);
      }
      skirt(a[0], c[0]);
      skirt(c.at(-1)!, a.at(-1)!);
      if (!rail) continue;
      for (const j of [0, 1]) {
        const [x, y, z] = a[j],
          [u, h, v] = c[j];
        b.walls.between(h - 1.45, y + 0.934).add([x, z], [u, v], 0.047, false);
        b.box(x, y + 0.46, z, 0.046, 0.951, 0.051, 0x4a4440);
        if (last) b.box(u, h + 0.46, v, 0.046, 0.951, 0.051, 0x4a4440);
        b.box(
          (x + u) / 2,
          (y + h) / 2 + 0.929,
          (z + v) / 2,
          0.052,
          0.061,
          Math.hypot(h - y, v - z) + 0.03,
          0x4a4440,
          0,
          -Math.atan((h - y) / (v - z)),
        );
      }
    }
  }
}
