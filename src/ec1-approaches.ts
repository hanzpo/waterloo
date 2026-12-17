import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { eastGrade } from "./east-grade.ts";
import { ec1Frame, ec1Point } from "./ec1-frame.ts";
import { levels, entries } from "./ec1-plan.ts";

// The ends on both sides of the atrium pick up the existing parking
// walks. Sample the crossfall at both corners of each tie-in.
const [first] = levels;
const sections: {
  p: [number, number, number][];
  rail: boolean;
  treads: number;
}[] = [];
function section(
  centre: number[],
  angle: number,
  width: number,
  height?: number,
) {
  const [x, z] = centre;
  return [-width / 2, width / 2].map((d) => {
    const u = x + d * Math.cos(angle),
      v = z - d * Math.sin(angle);
    return [u, height ?? eastGrade(u, v)! + 0.023, v];
  });
}
function connect(a: number[][], b: number[][], rail = false, treads = 0) {
  sections.push({
    p: [
      a[0] as [number, number, number],
      a[1] as [number, number, number],
      b[1] as [number, number, number],
      b[0] as [number, number, number],
    ],
    rail,
    treads,
  });
}
function plaza(u: number, v: number, w: number, y: number) {
  return section(ec1Point(u, v), ec1Frame.angle, w, y);
}
const front = plaza(775, 191, 5.96, first);
const apron = plaza(777, 143, 5.96, 4.169);
connect(front, apron, true);
const direction = -Math.atan2(10.5, 10.54);
const curb = section([543.604, -398.697], direction, 2.45);
const crossing = section([545.61, -400.71], direction, 2.45);
connect(apron, curb);
const patio = plaza(775, 576, 10.64, first);
connect(plaza(775, 513, 10.64, first), patio);
const turn = plaza(775, 634, 6.35, 4.121);
connect(patio, turn);
connect(turn, section([509.55, -365.31], -Math.atan2(10.71, 10.44), 2.45));
for (const [key, u, v, , angle] of entries) {
  const run = {
    "North stair": 4.32,
    "South stair": 3.58,
    "Games Institute": 3.98,
    "HR egress": 2.97,
    "1021B": 2.45,
  }[key];
  if (!run) continue;
  const normal = ec1Frame.angle + angle;
  const [x, z] = ec1Point(u, v);
  const end = (d: number, y?: number) =>
    section(
      [x + Math.sin(normal) * d, z + Math.cos(normal) * d],
      normal,
      1.856,
      y,
    );
  const landing = end(1.179, first),
    toe = end(run);
  const steps = Math.round((first - (toe[0][1] + toe[1][1]) / 2) / 0.177);
  connect(end(0, first), landing, steps >= 3);
  connect(landing, toe, steps >= 3, steps >= 3 ? steps : 0);
}

// Use the very same split for the collision height and the top faces of
// the walks so the west end moves with the grade of the EC5 parking lot.
function triangle(
  [x, y, z]: number[],
  [u, h, v]: number[],
  [a, b, c]: number[],
) {
  const du = u - x,
    dv = v - z,
    da = a - x,
    dc = c - z,
    den = du * dc - dv * da;
  return (px: number, pz: number) => {
    const l = ((px - x) * dc - (pz - z) * da) / den;
    const r = ((pz - z) * du - (px - x) * dv) / den;
    if (l >= -0.0001 && r >= -0.0001 && l + r <= 1.0001)
      return y + (h - y) * l + (b - y) * r;
    return undefined;
  };
}
const surfaces = sections.flatMap(({ p: [a, b, c, d] }) => [
  triangle(a, b, c),
  triangle(a, c, d),
]);
export function approachHeight(x: number, z: number) {
  for (const surface of surfaces) {
    const y = surface(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
}

export function ec1Approaches(
  b: Build,
  t: Record<string, MeshStandardMaterial>,
  drape: (
    b: Build,
    points: number[][],
    h: number,
    m: MeshStandardMaterial,
    cut?: number[][],
    clipped?: boolean,
    offVerge?: boolean,
  ) => void,
) {
  // The roadway is crowned at the crossing. Follow its triangles through
  // the last 2.84 metres to meet the crest.
  drape(
    b,
    [curb[0], curb[1], crossing[1], crossing[0]].map(([x, , z]) => [x, z]),
    0.023,
    t.path,
  );
  const mix = (a: number[], c: number[], f: number) =>
    a.map((x: number, i: number) => x + f * (c[i] - x));
  const iron = 0x474337;
  const wall = b.walls.between(1.43, first + 1.035);
  const posts = new Set<string>();
  function handrail([x, y, z]: number[], [u, h, v]: number[]) {
    const run = Math.hypot(x - u, z - v);
    for (let i = 0, n = Math.ceil(run / 1.38); i <= n; i++) {
      if (i === 0 || i === n) {
        const id = i ? [u, v].join() : [x, z].join();
        if (posts.has(id)) continue;
        posts.add(id);
      }
      const f = i / n;
      b.pole(
        x + (u - x) * f,
        y + (h - y) * f + 0.431,
        z + (v - z) * f,
        0.047,
        0.957,
        iron,
      );
    }
    for (const dy of [0.47, 0.89])
      b.box(
        (x + u) / 2,
        (h + y) / 2 + dy,
        (z + v) / 2,
        0.047,
        0.047,
        Math.hypot(run, h - y),
        iron,
        Math.atan2(u - x, v - z),
        Math.atan2(y - h, run),
      );
    wall.add([x, z], [u, v], 0.044, false);
  }
  function skin(
    p: number[][],
    material: MeshStandardMaterial,
    top: boolean,
    flip: boolean,
  ) {
    const uv = p.map(([x, y, z]) => (top ? [x, z] : [x + z * 0.77, y]));
    b.face(p, material, uv, flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
  }
  const lower = ([x, y, z]: number[]): [number, number, number] => [
    x,
    y - 2.86,
    z,
  ];
  for (const {
    p: [a, c, d, e],
    rail,
    treads,
  } of sections) {
    if (rail) {
      handrail(a, e);
      handrail(c, d);
    }
    // The Columbia approach leaves the frame in the opposite direction.
    const front = (c[2] - a[2]) * (d[0] - a[0]) > (c[0] - a[0]) * (d[2] - a[2]);
    const n = treads || 1;
    for (let i = 0; i < n; i++) {
      const l = mix(a, e, i / n),
        r = mix(c, d, i / n),
        p = mix(a, e, (i + 1) / n),
        q = mix(c, d, (i + 1) / n);
      const s = [p[0], treads ? l[1] : p[1], p[2]],
        t1 = [q[0], treads ? r[1] : q[1], q[2]];
      skin([l, r, t1, s], t.path, true, !front);
      skin([s, l, lower(l), lower(s)], t.stone, false, front);
      skin([r, t1, lower(t1), lower(r)], t.stone, false, front);
      if (treads) skin([s, t1, q, p], t.stone, false, !front);
    }
  }
}
