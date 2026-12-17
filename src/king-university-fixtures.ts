import type { BufferAttribute, Group, Object3D } from "three";
import type { CityTile, Detail, Edge, SceneMesh, Point } from "./types.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { MeshStandardMaterial, Vector3 } from "three";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { kingJunctions } from "./king-junction-sites.ts";
import { hydro, sites } from "./university-east-fixtures-sites.ts";
import { junctionAspect } from "./king-university-signals.ts";

const images = {
  white: [31, 31, 1, 1],
  head: [0, 0, 4, 10],
  ped: [12, 0, 5, 6],
  notice: [22, 0, 3, 5],
  back: [25, 0, 4, 10],
  button: [29, 0, 3, 6],
  metal: [22, 5, 3, 5],
  pole: [0, 10, 4, 21],
  lamp: [4, 10, 5, 9],
  pedBack: [9, 10, 5, 9],
  regina: [14, 10, 17, 3],
  weber: [14, 13, 17, 3],
  avenue: [14, 16, 17, 3],
  marsland: [14, 19, 17, 3],
};

const steel = 0x949b9e,
  iron = 0x575b5b,
  black = 0x212428,
  yellow = 0xd5982c;
let material: MeshStandardMaterial;
function hardware() {
  if (!material) {
    const map = texture("art/UniversityEastFixtures");
    const emissiveMap = texture("art/UniversityEastLenses");
    map.flipY = emissiveMap.flipY = false;
    material = new MeshStandardMaterial({
      name: "Gateway • signal faces",
      map,
      emissiveMap,
      emissive: 0xffffff,
      emissiveIntensity: 0.79,
      roughness: 0.72,
      vertexColors: true,
    });
  }
  return material;
}

function tube(
  g: FrontageMesh,
  a: number[] | (string | number)[],
  y: number,
  b: number[] | (string | number)[],
  top: number,
  r: number,
  skin: string | number,
  n = 4,
  tip = r,
) {
  const dx = (b[0] as number) - (a[0] as number),
    dz = (b[1] as number) - (a[1] as number),
    dy = top - y;
  const run = Math.hypot(dx, dz),
    length = Math.hypot(run, dy);
  const ux = run ? dz / run : 1,
    uz = run ? -dx / run : 0;
  const cap: number[][] = [];
  let last!: number[], end!: number[], h!: number;
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    const u = Math.cos(t),
      v = Math.sin(t) / length;
    const x = ux * u + uz * dy * v,
      z = uz * u - ux * dy * v;
    const p = [(a[0] as number) + x * r, (a[1] as number) + z * r];
    const q = [(b[0] as number) + x * tip, (b[1] as number) + z * tip];
    const rise = run * v;
    if (i) {
      g.quad(
        last,
        p,
        q,
        end,
        [y + h * r, y + rise * r],
        [top + rise * tip, top + h * tip],
        skin,
      );
      if (!run) cap.push(q);
    }
    last = p;
    end = q;
    h = rise;
  }
  if (!run) g.cap(cap, top, skin);
}

type Boom = [
  direction: string,
  u: number,
  v: number,
  y: number,
  blade?: string,
  mode?: string | false,
];

function blend(a: number[], b: number[], t: number): [number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function cable(g: FrontageMesh, a: Point, y: number, b: Point, top: number) {
  const profile = [
    [0, 0.016],
    [0.014, -0.008],
    [-0.014, -0.008],
  ];
  for (let i = 0; i < 3; i++) {
    const [u, h] = profile[i],
      [v, k] = profile[(i + 1) % 3];
    g.quad(
      [a[0], a[1] + u],
      [a[0], a[1] + v],
      [b[0], b[1] + v],
      [b[0], b[1] + u],
      [y + h, y + k],
      [top + k, top + h],
      black,
    );
  }
}

function crossarm(g: FrontageMesh, [x, z]: number[]) {
  return g.face([x, z], [x + 1, z + (x > 2342 ? -0.117 : 0.01)]);
}

function span(g: FrontageMesh, i: number) {
  const [x, z, top, light] = hydro[i];
  const pole = [x, z];
  const f = crossarm(g, pole);
  tube(g, pole, -0.035, pole, top, 0.189, "pole", 8, 0.123);
  g.collision(pole, pole, 0.184, -0.05, top);

  if (light) {
    const elbow = f.point(0, 2.43);
    tube(g, pole, light - 1.05, elbow, light - 0.09, 0.07, steel, 5, 0.049);
    tube(g, elbow, light - 0.09, f.point(0, 3.21), light, 0.05, steel, 5);
    const bottom = light - 0.05,
      rim = light + 0.082;
    f.panel(-0.19, 0.19, bottom, rim, "metal", 3.79);
    f.panel(0.19, -0.19, bottom, rim, "metal", 2.99);
    g.wall(f.point(-0.19, 2.99), f.point(-0.19, 3.79), bottom, rim, steel);
    g.wall(f.point(0.19, 3.79), f.point(0.19, 2.99), bottom, rim, steel);
    f.deck(-0.19, 0.19, 2.99, 3.79, rim, steel);
    f.deck(-0.19, 0.19, 3.79, 2.99, bottom, "lamp");
  }

  const y = Math.min(14.12, top - 0.39);
  f.box(
    -0.088,
    0.048,
    y - 0.247,
    y - 0.117,
    -1.16,
    1.16,
    0x685543,
    0x685543,
    true,
  );
  for (const offset of [-1.01, 0.24, 1.01]) {
    const end = f.point(0, offset);
    tube(g, end, y - 0.135, end, y + 0.021, 0.067, iron, 4);
    if (!i) continue;
    const [px, , h] = hydro[i - 1];
    const prev = crossarm(g, hydro[i - 1]).point(0, offset);
    const height = Math.min(14.12, h - 0.39);
    const sag = (x - px) * 0.012;
    const a = blend(prev, end, 1 / 3),
      b = blend(prev, end, 2 / 3);
    const lo = (height * 2 + y) / 3 - sag,
      hi = (height + y * 2) / 3 - sag;
    cable(g, prev, height, a, lo);
    cable(g, a, lo, b, hi);
    cable(g, b, hi, end, y);
  }
}

function casing(
  g: FrontageMesh,
  rows: [number[], number[], number, number][][],
  column: number,
  f: Frontage,
  y: number,
) {
  const walk = column >= 2;
  const r = walk ? 0.221 : 0.238,
    h = walk ? 0.262 : 0.61;
  const color = walk ? black : yellow;
  g.wall(f.point(-r, -0.114), f.point(-r, 0.099), y - h, y + h, color);
  g.wall(f.point(r, 0.099), f.point(r, -0.114), y - h, y + h, color);
  f.deck(-r, r, -0.114, 0.099, y + h, color);
  f.deck(-r, r, 0.099, -0.114, y - h, color);
  f.panel(r, -r, y - h, y + h, walk ? "pedBack" : "back", -0.114);
  rows[column].push([f.point(-r, 0.099), f.point(r, 0.099), y - h, y + h]);
  if (walk) {
    f.box(
      -0.23,
      0.23,
      y + h - 0.013,
      y + h + 0.023,
      0.06,
      0.245,
      black,
      black,
      true,
    );
    return;
  }

  for (const light of [y - 0.38, y, y + 0.38]) {
    let a = -0.157,
      u = light - 0.015;
    for (const b of [-0.087, 0.087, 0.157]) {
      const v = light + (b > 0.1 ? -0.015 : 0.143);
      g.quad(
        f.point(a, 0.089),
        f.point(b, 0.089),
        f.point(b * 1.03, 0.285),
        f.point(a * 1.03, 0.285),
        [u, v],
        [v - 0.02, u - 0.02],
        black,
      );
      a = b;
      u = v;
    }
  }
}

export interface Site {
  key: string;
  start?: number;
  end?: number;
  avenue: number;
  cross: number;
  supports:
    | [
        number[],
        [string, number, number, number, (string | undefined)?],
        ([string, number, number, number, (string | undefined)?] | undefined)?,
      ][]
    | [number[], [string, number, number, number, (string | undefined)?]][]
    | [
        string | number,
        number,
        (number | undefined)?,
        (number | undefined)?,
        (null | undefined)?,
        (string | boolean | undefined)?,
      ][][];
}

function junction(
  g: FrontageMesh,
  rows: [number[], number[], number, number][][],
  site: Site,
) {
  const angles = {
    W: site.avenue,
    E: site.avenue + Math.PI,
    N: site.cross,
    S: site.cross + Math.PI,
  };
  for (const [[x, z, timber], ...booms] of site.supports) {
    const p = [x, z];
    if (!timber) {
      const top =
        Math.max(...(booms.map((boom) => boom![3]) as number[])) + 0.83;
      tube(g, p, -0.02, p, 0.14, 0.211, 0x969488, 8, 0.204);
      tube(g, p, 0.119, p, 0.22, 0.178, iron, 8);
      tube(g, p, 0.2, p, top, 0.134, "metal", 8, 0.084);
      g.collision(p as number[], p as number[], 0.18, -0.05, top);
    }
    for (const [direction, u, v, y, blade, mode] of booms as Boom[]) {
      const column = direction === "W" || direction === "E" ? 0 : 1;
      const angle = angles[direction as keyof typeof angles],
        nx = Math.cos(angle),
        nz = Math.sin(angle);
      const face = ([r, s]: (string | number)[] | Point) =>
        g.face(
          [r as number, s as number],
          [(r as number) + nz, (s as number) - nx],
        );
      const head = [u, v],
        frame = face(p);
      const side = Math.sign((u! - (x as number)) * nz - (v! - z) * nx);
      const run = Math.hypot(u! - (x as number), v! - z);
      const root = y! - 0.063 * run;
      if (mode !== "walk") {
        tube(g, p, root, head, y, 0.094, steel, 6, 0.055);
        casing(g, rows, column, face(head), y);
      }
      if (blade) {
        const half = blade === "avenue" ? 1.17 : 0.95;
        const t = (half + 0.44) / run;
        const a = blend(head, p as number[], t);
        const sign = g.face(a, [
          a[0] + side * (u! - (x as number)),
          a[1] + side * (v! - z),
        ]);
        const h = y! + (root - y!) * t;
        for (const d of [-0.58, 0.58]) {
          const height = h + d * side * 0.063;
          sign.box(
            d - 0.024,
            d + 0.024,
            height - 0.081,
            height + 0.081,
            -0.055,
            0.086,
            iron,
            iron,
            true,
          );
        }
        sign.box(
          -half,
          half,
          h - 0.19,
          h + 0.19,
          0.072,
          0.103,
          blade,
          steel,
          true,
        );
      }

      if (mode === false) continue;
      const hinge = frame.point(side * 0.71, 0.042);
      const walk = frame.point(side * 0.84, 0.055);
      tube(g, p, 3.73, hinge, 3.72, 0.044, steel);
      tube(g, hinge, 3.72, walk, 3.57, 0.044, steel);
      tube(g, walk, 3.44, walk, 3.57, 0.039, iron);
      casing(g, rows, column + 2, face(walk), 3.24);
      if (timber && site.key === "universityWeber") {
        frame.box(-0.085, 0.085, 1.37, 1.65, 0.127, 0.19, "notice", iron, true);
      }
      const d = timber ? 0.184 : 0.13;
      frame.box(
        -0.067,
        0.067,
        0.959,
        1.224,
        d - 0.036,
        d + 0.051,
        "button",
        iron,
        true,
      );
    }
  }
}

type Aspect = NonNullable<ReturnType<typeof junctionAspect>>;
type Panel = [a: number[], b: number[], low: number, high: number];

// Put the animated panels at the end of each mesh for a single short UV upload.
function signals(g: FrontageMesh, groups: { key: string; rows: Panel[][] }[]) {
  let count = 0;
  const panels = groups.map(({ key, rows }) => {
    const sizes = rows.map((row, i) => {
      for (const [a, b, low, high] of row)
        g.wall(a, b, low, high, i < 2 ? "head" : "ped");
      count += row.length * 4;
      return row.length * 4;
    });
    return { key, sizes, end: count, seen: null as Aspect | null };
  });
  const mesh = g.finish(groups[0].key + "Fixtures");
  const uv = mesh!.geometry.attributes.uv,
    first = uv.count - count;
  function change() {
    let start = first,
      dirty = false;
    for (const group of panels) {
      const state = junctionAspect(group.key);
      if (state === group.seen) {
        start = first + group.end;
        continue;
      }
      for (let i = 0; i < 4; i++) {
        const end = start + group.sizes[i];
        if (start < end && state![i] !== group.seen?.[i]) {
          const [x, , w] = i < 2 ? images.head : images.ped;
          const u = x + state![i] * w;
          const l = (u + 0.0625) / 32,
            r = (u + w - 0.0625) / 32;
          for (let j = start; j < end; j += 4)
            uv.setX(j, l)
              .setX(j + 1, r)
              .setX(j + 2, r)
              .setX(j + 3, l);
          dirty = true;
        }
        start = end;
      }
      group.seen = state!;
    }
    if (!dirty) return;
    (uv as BufferAttribute).clearUpdateRanges();
    (uv as BufferAttribute).addUpdateRange(first * 2, count * 2);
    uv.needsUpdate = true;
  }
  mesh!.castShadow = false;
  mesh!.onBeforeRender = change;
  change();
  return mesh;
}

export function kingUniversityFixtures(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
) {
  const east = sites[key as keyof typeof sites],
    north = kingJunctions[key as keyof typeof kingJunctions];
  if (!east && !north) return data;
  const g = frontageMesh(group, edges, { images, material: hardware() });
  if (east) {
    for (let i = east.start; i < east.end; i++) span(g, i);
  }
  const groups = (east ? [east] : north).map((site) => {
    const rows = [[], [], [], []];
    junction(g, rows, site);
    return { key: site.key, rows };
  });
  const mesh = signals(g, groups)!;
  mesh.geometry.computeBoundingSphere();
  const { center, radius } = mesh.geometry.boundingSphere!;
  details.push((p, phone) => {
    mesh.visible =
      (center.x - p.x) ** 2 + (center.z - p.z) ** 2 <
      (radius + (phone ? 105 : 185)) ** 2;
  });
  return data;
}

// The KingUniversity model has the poles, housings and a sheet of fixed indications.
// Move only those quads to the live atlas, preserving their exact mounting points.
export function bindKingUniversitySignals(scene: SceneMesh | Group) {
  let envelope!: SceneMesh;
  scene.traverse((o) => {
    if (o.material?.name === "KingUniversity • envelope") envelope = o;
  });
  if (!envelope) return;
  const { geometry, matrixWorld } = envelope;
  const { position, uv } = geometry.attributes;
  const { array } = geometry.index!;
  const university = [[], [], [], []],
    crossing = [[], [], [], []];
  const keep: number[] = [];
  const point = (i: number) =>
    new Vector3()
      .fromBufferAttribute(position, i)
      .applyMatrix4(matrixWorld)
      .sub(scene.position);
  for (let i = 0; i < array.length; i += 6) {
    const a = array[i],
      b = array[i + 1],
      c = array[i + 2];
    const u = Math.round(uv.getX(a) * 2048),
      v = Math.round(uv.getY(a) * 2048);
    const motor = v === 941 && (u === 6 || u === 248);
    const walk = v === 658 && (u === 496 || u === 802);
    if (!motor && !walk) {
      keep.push(...array.subarray(i, i + 6));
      continue;
    }
    if (Math.round(uv.getY(b) * 2048) !== v || uv.getY(c) >= uv.getY(a)) return;
    const l = point(a),
      r = point(b),
      top = point(c);
    const rows = l.z > 0 ? crossing : university;
    const column = motor ? (u === 6 ? 1 : 0) : u === 496 ? 3 : 2;
    (rows[column] as [number[], number[], number, number][]).push([
      [l.x, l.z],
      [r.x, r.z],
      l.y,
      top.y,
    ]);
  }
  if (array.length - keep.length !== 24 * 6) return;
  geometry.setIndex(keep);
  const g = frontageMesh(scene, [], { images, material: hardware() });
  signals(g, [
    { key: "kingUniversity", rows: university },
    { key: "kingWLU", rows: crossing },
  ]);
  scene.updateMatrixWorld(true);
}
