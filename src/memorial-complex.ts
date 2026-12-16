import type { CityTile, Edge } from "./types.ts";
import type { Object3D } from "three";
import type { FrontageMesh } from "./king-student-mesh.ts";
import { MeshStandardMaterial } from "three";
import { texture } from "./build.ts";
import { wayID } from "./city-plan.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { memorial } from "./memorial-complex-grade.ts";
import { arena, civic } from "./memorial-complex-arena.ts";
import { pavilion } from "./memorial-complex-pavilion.ts";
import { swimplex } from "./memorial-complex-pool.ts";
import { mainEntrance } from "./memorial-complex-entrance.ts";

const images: Record<string, number[]> = {
  white: [31, 31, 1, 1],
  blue: [13, 0, 4.5625, 8],
  court: [22, 0, 10, 8],
  entryB: [0, 8, 7, 6],
  entryC: [7, 8, 7, 6],
  entryD: [14, 8, 7, 6],
  pavilion: [21, 8, 11, 6],
  identity: [0, 14, 14, 6],
  skin: [14, 14, 9, 6],
  base: [23, 14, 9, 6],
  gold: [0, 20, 8, 5],
  emerald: [8, 20, 8, 5],
  smoke: [16, 20, 8, 5],
  sidelight: [16, 20, 1.7, 5],
  stone: [24, 20, 8, 5],
  pv: [0, 25, 6, 4],
  roof: [6, 25, 8, 4],
  vent: [14, 25, 4, 4],
  garage: [18, 25, 6, 4],
  red: [24, 25, 5, 4],
  service: [29, 25, 3, 4],
  metal: [0, 29, 4, 3],
  cement: [4, 29, 4, 3],
  tread: [8, 29, 4, 3],
  wood: [12, 29, 4, 3],
};
for (let i = 0; i < 3; i++) {
  const pair = 12.875 / 3;
  images["entry" + i] = [i * pair, 0, pair + 0.125, 8];
  for (const [j, flag] of ["canada", "ontario", "city"].entries()) {
    images[flag + i] = [16 + 5 * j + 1.625 * i, 29, 1.75, 3];
  }
}

const { x, z, angle, base, point } = memorial;
let material: MeshStandardMaterial;

function parts(mesh: FrontageMesh, edges: Edge[]) {
  function stop(a: number[], b: number[], h = 14, r = 0.04) {
    edges.push([
      ...point(...(a as [number])),
      ...point(...(b as [number])),
      r,
      base - 2,
      base + h,
    ]);
  }
  function wall(
    a: number[],
    b: number[],
    y: number,
    h: number,
    skin: string | number,
    n = 1,
    rows = 1,
    tint?: number | number[],
  ) {
    mesh
      .face(a, b)
      .bays(
        0,
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        y,
        h,
        n,
        rows,
        skin,
        0,
        tint,
      );
  }
  function side(
    a: number[],
    b: number[],
    h: number,
    skin: string | number = "base",
    y = -1.48,
    n = 1,
  ) {
    wall(a, b, y, h, skin, n);
    if (y < 0.21) stop(a, b, h);
  }
  function deck(
    l: number,
    t: number,
    r: number,
    b: number,
    h: number | number[],
    skin: string | number = "roof",
    n = 1,
    m = 1,
  ) {
    const dx = (r - l) / n,
      dz = (b - t) / m;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = l + i * dx,
          v = t + j * dz;
        mesh.quad(
          [u, v + dz],
          [u + dx, v + dz],
          [u + dx, v],
          [u, v],
          h,
          h,
          skin,
        );
      }
  }
  function block(
    l: number,
    t: number,
    r: number,
    b: number,
    y: number | number[],
    h: number | number[],
    skin: string | number,
    cap: string | number = "roof",
    closed = false,
  ) {
    const f = mesh.face([l, t], [r, t]);
    f.panel(0, r - l, y, h, skin, b - t);
    f.panel(r - l, 0, y, h, skin);
    mesh.wall([l, t], [l, b], y, h, skin);
    mesh.wall([r, b], [r, t], y, h, skin);
    deck(l, t, r, b, h, cap);
    if (closed) deck(l, b, r, t, y, skin);
  }
  function rail(
    a: number[],
    b: number[],
    h: number,
    y: number,
    tint: string | number,
  ) {
    const f = mesh.face(a, b),
      u = f.length;
    const n = Math.ceil(u / 2.28);
    for (let i = 0; i <= n; i++) {
      const x = (u * i) / n,
        top = h + ((y - h) * i) / n;
      f.box(
        x - 0.019,
        x + 0.019,
        top - 1,
        top - 0.032,
        -0.019,
        0.019,
        tint,
        tint,
        true,
      );
    }
    const p = f.point(0, -0.027),
      q = f.point(0, 0.027),
      r = f.point(u, 0.027),
      s = f.point(u, -0.027);
    mesh.wall(q, r, [h - 0.07, y - 0.07], [y, h], tint);
    mesh.wall(s, p, [y - 0.07, h - 0.07], [h, y], tint);
    mesh.quad(p, q, r, s, h, y, tint);
    mesh.quad(q, p, s, r, h - 0.07, y - 0.07, 0x41474a);
    mesh.wall(p, q, h - 0.07, h, tint);
    mesh.wall(r, s, y - 0.07, y, tint);
  }
  return { ...mesh, side, stop, run: wall, deck, block, rail };
}

export type MemorialKit = ReturnType<typeof parts>;

export function memorialComplex(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
) {
  if (key !== "1_2") return data;
  if (!material) {
    const map = texture("art/MemorialComplex");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      roughness: 0.68,
      vertexColors: true,
    });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const kit = parts(mesh, edges);
  arena(kit);
  civic(kit);
  swimplex(kit);
  mainEntrance(kit);
  pavilion(kit);
  const object = mesh.finish("Waterloo Memorial Recreation Complex")!;
  object.position.set(x, base, z);
  object.rotation.y = angle;
  object.updateMatrix();
  object.matrixAutoUpdate = false;
  const b = data.b.filter((row) => {
    const id = wayID(row);
    return id !== 2010276651 && id !== 2394353913;
  });
  return { ...data, b };
}
