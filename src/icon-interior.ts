import type { Action } from "./types.ts";
import type { McSeat } from "./mc-room.ts";
import type { BufferGeometry } from "three";
import { CylinderGeometry, MeshStandardMaterial, SphereGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Build, PI, texture, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { pane } from "./door-joinery.ts";

export const plaster = 0xdbd9d2,
  graphite = 0x27272c,
  nickel = 0xbdbab2,
  quarter = PI / 2;
const cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.157);
const orb = new SphereGeometry(0.5, 12, 8);
const lamp = new CylinderGeometry(0.296, 0.5, 1, 18, 1, true);
const finishes: Record<string, MeshStandardMaterial> = {};

export function finish() {
  if (!finishes.oak) {
    finishes.oak = new MeshStandardMaterial({
      map: texture("art/white_maple_veneer-Diffuse"),
      roughness: 0.5,
    });
    finishes.walnut = t.wood.clone();
    finishes.walnut.color.set(0x796863);
    finishes.walnut.normalScale.setScalar(0.23);
    finishes.stone = new MeshStandardMaterial({
      map: t.marble.map,
      roughness: 0.245,
      metalness: 0.115,
    });
    finishes.fabric = new MeshStandardMaterial({
      map: t.broadloom.map,
      roughness: 0.94,
      normalMap: t.broadloom.normalMap,
    });
    finishes.fabric.normalScale.setScalar(0.23);
    finishes.leather = new MeshStandardMaterial({
      roughness: 0.39,
      normalMap: t.broadloom.normalMap,
    });
    finishes.leather.normalScale.setScalar(0.064);
  }
  return finishes;
}

// Tools for a fitting at one place in a room, from Interior.frame.
export type Fitting = ReturnType<Interior["frame"]>;
type Shape = [
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  d: number,
  c: number,
  m?: MeshStandardMaterial,
  rx?: number,
  rz?: number,
];

export type IconSeat = McSeat & { approach: number[] };

// A room or the open deck above it.
export interface Room extends Omit<Interior, "w" | "d" | "raised"> {
  raised(y: number): Room;
}

export class Interior extends Build {
  declare w: number;
  declare d: number;
  declare h: number;
  declare scale: number;
  override layout: number[][] = [];
  seats: IconSeat[] = [];
  override actions: Action[] = [];
  constructor(
    w: number,
    d: number,
    h: number,
    material?: MeshStandardMaterial,
    scale = 1,
  ) {
    super(Infinity);
    this.w = w;
    this.d = d;
    this.h = h;
    this.scale = scale;
    this.walls.rect(0, 0, w * scale, d * scale);
    if (material) this.tile(-w / 2, -d / 2, w / 2, d / 2, material);
    this.box(0, h + 0.07, 0, w, 0.14, d, 0xf3f1ec);
  }
  tile(
    l: number,
    n: number,
    r: number,
    s: number,
    material: MeshStandardMaterial,
    y = 0,
  ) {
    this.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      material,
    );
  }
  block(x: number, z: number, w: number, d: number, high = false) {
    const rect = [x, z, w, d].map((v) => v * this.scale);
    this.layout.push(rect);
    this.walls.rect(...(rect as [number, number, number, number]), high);
  }
  partition(
    l: number,
    n: number,
    r: number,
    s: number,
    color = plaster,
    h = this.h,
    mat: MeshStandardMaterial,
  ) {
    const x = (l + r) / 2,
      z = (n + s) / 2;
    this.box(x, h / 2, z, r - l, h, s - n, color, 0, 0, 0, mat);
    this.block(x, z, r - l, s - n, true);
  }
  downlight(x: number, z: number, h = this.h) {
    this.pole(x, h - 0.009, z, 0.131, 0.018, nickel, 0, 0, 0, t.zinc);
    this.pole(x, h - 0.02, z, 0.097, 0.006, 0xfff2dd, 0, 0, 0, t.lit);
  }
  frame(x: number, z: number, angle = 0) {
    const { point } = axes(x, z, angle);
    const xyz = (u: number, y: number, v: number): [number, number, number] => {
      const [x, z] = point(u, v);
      return [x, y, z];
    };
    const box = (
      u: number,
      y: number,
      v: number,
      w: number,
      h: number,
      d: number,
      c: number,
      m?: MeshStandardMaterial,
      rx = 0,
    ) => this.box(...xyz(u, y, v), w, h, d, c, angle, rx, 0, m);
    const shape = (
      g: BufferGeometry,
      u: number,
      y: number,
      v: number,
      w: number,
      h: number,
      d: number,
      c: number,
      m?: MeshStandardMaterial,
      rx = 0,
      rz = 0,
    ) => this.shape(g, ...xyz(u, y, v), w, h, d, c, angle, rx, rz, m);
    return {
      point,
      box,
      shape,
      pad: (...args: Shape) => shape(cushion, ...args),
      oval: (...args: Shape) => shape(orb, ...args),
      shade: (...args: Shape) => shape(lamp, ...args),
      pole: (
        u: number,
        y: number,
        v: number,
        dia: number,
        h: number,
        c: number,
        m?: MeshStandardMaterial,
        rx = 0,
        rz = 0,
      ) => this.pole(...xyz(u, y, v), dia, h, c, angle, rx, rz, m),
      tube: (a: number[], b: number[], dia: number, c: number) =>
        this.tube(
          xyz(...(a as [number, number, number])),
          xyz(...(b as [number, number, number])),
          dia,
          c,
        ),
      glass: (
        u: number,
        y: number,
        v: number,
        w: number,
        h: number,
        m = t.insideGlass,
        c = 0xffffff,
      ) => pane(this, ...xyz(u, y, v), w, h, m, c, angle),
      contact: (u: number, v: number, w: number, d: number, y = 0.006) =>
        this.contact(...point(u, v), w, d, y, angle),
      block: (u: number, v: number, w: number, d: number, high?: boolean) => {
        const swap = Math.abs(Math.sin(angle)) > 0.5;
        this.block(...point(u, v), swap ? d : w, swap ? w : d, high);
      },
      seat: (u: number, y: number, v: number, stand: number) => {
        const [x, z] = point(u, v);
        this.seats.push({
          x: x * this.scale,
          y: y + this.datum,
          z: z * this.scale,
          angle,
          id: "ICON/" + this.seats.length,
          approach: [...point(u, stand).map((v) => v * this.scale), this.datum],
        });
      },
      decal: (
        u: number,
        y: number,
        v: number,
        w: number,
        h: number,
        draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
        px: number,
      ) => this.panel(...xyz(u, y, v), w, h, angle, draw, px),
    };
  }
}
