import type { Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { MeshStandardMaterial } from "three";
import { texture } from "./build.ts";
import { wayID } from "./city-plan.ts";
import type { Frontage } from "./king-student-mesh.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { hospitalStreet } from "./midtown-hospital-city.ts";
import { hospitalWings, parkingDeck } from "./midtown-hospital-wings.ts";
import { forecourt } from "./midtown-hospital-arrival.ts";

const images = {
  ward: [0, 0, 6, 4],
  bright: [6, 0, 6, 4],
  curve: [12, 0, 3, 4],
  twin: [15, 0, 4, 4],
  slot: [19, 0, 3, 4],
  brick: [22, 0, 5, 4],
  pier: [27, 0, 5, 4],
  er: [0, 4, 5, 5],
  erBlue: [5, 4, 5, 5],
  ambulance: [10, 4, 8, 5],
  gate: [18, 4, 5, 5],
  lobby: [23, 4, 5, 5],
  mirror: [28, 4, 4, 5],
  sign: [0, 9, 8, 3],
  wrhn: [8, 9, 4, 5],
  pay: [12, 9, 4, 5],
  directory: [16, 9, 4, 7],
  emergency: [20, 9, 4, 7],
  tower: [24, 9, 4, 7],
  doors: [28, 9, 4, 6],
  canada: [0, 12, 4, 2],
  hospital: [4, 12, 2, 2],
  access: [6, 12, 2, 2],
  letters: [0, 14, 8, 2],
  cancer: [8, 14, 8, 2],
  badge: [28, 15, 4, 1],
  garage: [0, 16, 10, 5],
  directoryBack: [10, 16, 5, 5],
  emergencyBack: [15, 16, 5, 5],
  glass: [20, 16, 6, 5],
  screen: [26, 16, 6, 5],
  soffit: [0, 21, 6, 5],
  stone: [6, 21, 4, 5],
  steel: [10, 21, 4, 5],
  siding: [14, 21, 5, 5],
  dark: [19, 21, 4, 5],
  shop: [23, 21, 5, 5],
  vent: [28, 21, 4, 5],
  gravel: [0, 26, 6, 6],
  roof: [6, 26, 6, 6],
  mulch: [12, 26, 5, 5],
  paver: [17, 26, 5, 5],
  green: [22, 26, 5, 5],
  copper: [27, 26, 5, 5],
  white: [31, 31, 1, 1],
};
const point = ([r, s]: number[]) => hospitalStreet.point(r, s);
const shades = [0xf2f0ed, 0xfffaf5, 0xf3f7ff, 0xffffff, 0xf7f3f3];
let material: MeshStandardMaterial;

// A wall face takes a picture, a colour or a painter. The third item of a
// corner overrides the face that starts there.
export type Painter = (
  face: Frontage,
  y: number,
  top: number,
  i: number,
) => void;
export type Corner = (number | string | Painter)[];
export type Kit = ReturnType<typeof fabric>;

function fabric(group: Object3D, edges: Edge[]) {
  const mesh = frontageMesh(group, edges, { images, material });
  const face = (a: number[], b: number[]) => mesh.face(point(a), point(b));
  const cap = (
    ring: number[][],
    y: number,
    skin: string | number,
    tint?: number,
  ) => mesh.cap(ring.map(point), y, skin, tint);
  function quad(
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    y: number | number[],
    top: number | number[],
    skin: string | number,
    tint?: number,
  ) {
    mesh.quad(point(a), point(b), point(c), point(d), y, top, skin, tint);
  }
  function block(
    ring: Corner[],
    y: number,
    top: number,
    skin: string | number | Painter,
    roof: string | number = "roof",
    solid = y <= 0,
  ) {
    const p = (ring as number[][]).map(point);
    let area = 0;
    for (let i = 0; i < p.length; i++) {
      const a = ring[i] as number[],
        b = ring[(i + 1) % p.length] as number[];
      area += a[0] * b[1] - a[1] * b[0];
    }
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      const f = area > 0 ? mesh.face(p[j], p[i]) : mesh.face(p[i], p[j]);
      const use = ring[i][2] ?? skin;
      if (typeof use === "function") use(f, y, top, i);
      else if (use) {
        const rows = Math.max(1, Math.round((top - y) / 3.7));
        f.bays(
          0,
          f.length,
          y,
          top,
          Math.ceil(f.length / 5.4),
          rows,
          use,
          0,
          shades,
        );
      }
      if (solid) f.stop(0, f.length, 0, 0.04, -0.18, top);
    }
    if (roof) mesh.cap(p, top, roof);
  }
  function box(
    r: number,
    s: number,
    right: number,
    back: number,
    y: number,
    top: number,
    skin: string | number | Painter,
    roof?: string | number,
  ) {
    block(
      [
        [r, s],
        [r, back],
        [right, back],
        [right, s],
      ],
      y,
      top,
      skin,
      roof,
    );
  }
  function post(
    r: number,
    s: number,
    y: number | number[],
    top: number,
    radius: number,
    skin: string | number,
    solid = false,
    n = 8,
  ) {
    const ring: number[][] = [];
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      ring.push([r + Math.cos(a) * radius, s + Math.sin(a) * radius]);
    }
    const world = ring.map(point);
    for (let i = 0; i < n; i++)
      mesh.wall(world[(i + 1) % n], world[i], y, top, skin);
    mesh.cap(world, top, skin);
    if (solid) {
      const center = point([r, s]);
      mesh.collision(center, center, radius, -0.1, top);
    }
  }
  return { face, cap, quad, block, box, post, finish: mesh.finish };
}

export function midtownHospital(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  path: GroundSheet,
) {
  if (key !== "3_6" && key !== "4_6") return data;
  if (!material) {
    const map = texture("art/MidtownHospital");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.74,
    });
  }
  const hospital = key === "3_6";
  const main = fabric(group, edges);
  if (hospital) {
    hospitalWings(main);
    main.finish("WRHN @ Midtown");
  } else {
    parkingDeck(main);
    forecourt(main, road, path, point);
    main.finish("WRHN arrivals and parking");
  }
  const id = hospital ? 727718623 : 1533185451;
  return { ...data, b: data.b.filter((row) => wayID(row) !== id) };
}
