import type { DoorLeaf } from "./door-motion.ts";
import type { Painter, Door } from "./types.ts";
import type { Build } from "./build.ts";
import * as T from "three";
import { canvas, textures as t } from "./build.ts";

// A sealed unit reads as one reflective surface at walking distance. Drawing
// both sides of a glass box doubles its tint and makes the edge shimmer.
const sheet = new T.PlaneGeometry();
export function pane(
  build: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  glass: T.MeshStandardMaterial,
  colour = 0xffffff,
  rotation = 0,
) {
  build.shape(sheet, x, y, z, w, h, 1, colour, rotation, 0, 0, glass);
}

// One open-ended, chamfered extrusion, shared by vertical and horizontal
// sections. The cut ends seat in the neighbouring rail or jamb.
function extrusion() {
  const profile = [
    [-0.46, -0.5],
    [0.46, -0.5],
    [0.5, -0.44],
    [0.5, 0.44],
    [0.46, 0.5],
    [-0.46, 0.5],
    [-0.5, 0.44],
    [-0.5, -0.44],
  ];
  const vertices: number[] = [],
    indices: number[] = [];
  for (let i = 0; i < profile.length; i++) {
    const [x, z] = profile[i],
      [u, v] = profile[(i + 1) % profile.length];
    const k = vertices.length / 3;
    vertices.push(x, -0.5, z, x, 0.5, z, u, 0.5, v, u, -0.5, v);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const section = extrusion();
export function rail(
  build: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  colour: number,
) {
  const upright = w < h;
  build.shape(
    section,
    x,
    y,
    z,
    Math.min(w, h),
    Math.max(w, h),
    d,
    colour,
    0,
    0,
    upright ? 0 : Math.PI / 2,
    t.zinc,
  );
}

// Adhesive vinyl sits on the glass. Cutouts write depth before the glazing
// pass so a distant pane cannot pull a nearer sticker behind it.
export function vinyl(w: number, h: number, draw: Painter) {
  return new T.MeshStandardMaterial({
    map: canvas(w, h, draw),
    alphaTest: 0.45,
    side: T.DoubleSide,
    roughness: 0.49,
  });
}

let caution: T.MeshStandardMaterial;
export function cautionLabel() {
  return (caution ??= vinyl(128, 160, (g, w, h) => {
    g.fillStyle = "#25538e";
    g.fillRect(3, 93, 122, 65);
    g.fillStyle = "#edb317";
    g.beginPath();
    g.arc(64, 59, 58, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = "#28231c";
    g.fillRect(8, 44, 112, 27);
    g.textAlign = "center";
    g.font = "bold 13px Arial";
    g.fillText("AUTOMATIC", 64, 38);
    g.fillText("DOOR", 64, 91);
    g.fillStyle = "#fffcec";
    g.font = "bold 19px Arial";
    g.fillText("CAUTION", 64, 64);
    g.font = "bold 12px Arial";
    g.fillText("ACTIVATE", 64, 132);
    g.fillText("SWITCH", 64, 148);
  }));
}

// The same bent tube serves as a short D pull or an extended ladder pull.
// Its return legs touch the plate, and its corner radii are independent
// of the width of the glazed leaf.
function bentPull() {
  const stations = [
    [-0.5, 0, -Math.PI / 2],
    [-0.5, 0.69, -Math.PI / 2],
    [-0.479, 0.901, -Math.PI / 4],
    [-0.426, 1, 0],
    [0.426, 1, 0],
    [0.479, 0.901, Math.PI / 4],
    [0.5, 0.69, Math.PI / 2],
    [0.5, 0, Math.PI / 2],
  ];
  const points: number[] = [],
    normals: number[] = [],
    indices: number[] = [];
  for (const [i, [y, z, turn]] of stations.entries()) {
    for (let j = 0; j < 6; j++) {
      const angle = (j * Math.PI) / 3;
      const nx = Math.cos(angle),
        ny = Math.sin(angle) * Math.sin(turn),
        nz = Math.sin(angle) * Math.cos(turn);
      points.push(0.012 * nx, y + 0.034 * ny, z + 0.151 * nz);
      normals.push(nx, ny, nz);
      if (i) {
        const a = (i - 1) * 6 + j,
          b = (i - 1) * 6 + ((j + 1) % 6);
        indices.push(a, a + 6, b, b, a + 6, b + 6);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  g.setIndex(indices);
  return g;
}
const hoop = bentPull();
const barrel = new T.CylinderGeometry(0.5, 0.5, 1, 6, 1, true);
export function pull(
  b: Build,
  x: number,
  y: number,
  face = 1,
  colour = 0xc3bfb7,
  length = 0.345,
) {
  b.shape(
    hoop,
    x,
    y,
    0.019 * face,
    1,
    length,
    0.081,
    colour,
    face === 1 ? 0 : Math.PI,
    0,
    0,
    t.zinc,
  );
}
export function hinges(
  b: Build,
  side: number,
  face: number,
  lo: number,
  hi: number,
  colour: number,
) {
  for (const h of [lo + 0.211, (lo + hi) * 0.5, hi - 0.184]) {
    b.shape(
      barrel,
      side * 0.002,
      h,
      face * 0.025,
      0.019,
      0.109,
      0.019,
      colour,
      0,
      0,
      0,
      t.zinc,
    );
  }
}
export function exitBar(
  b: Build,
  x: number,
  y: number,
  w: number,
  side: number,
  face = -1,
) {
  b.box(x, y, face * 0.046, w - 0.088, 0.079, 0.058, 0x5b5851, 0, 0, 0, t.zinc);
  b.box(
    x + side * 0.016,
    y,
    face * 0.082,
    w - 0.216,
    0.052,
    0.024,
    0xc3bfb7,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(
    x - side * (w / 2 - 0.095),
    y,
    face * 0.054,
    0.099,
    0.124,
    0.072,
    0x6b6963,
    0,
    0,
    0,
    t.zinc,
  );
}

// The post belongs to the fixed frame. Its centre stays put when either
// pair moves. Parallel doors have one hinge of the same hand per bay.
export function hingedLeaves(
  pivot: T.Group,
  d: Door,
  profile: { clear: number; post?: number; meeting?: number; depth?: number },
  make: (side: number, width: number, bank: number) => T.Group,
) {
  const single = d.single || d.parallel;
  const count = d.banks ?? 1;
  const span = (profile.clear - (count - 1) * (profile.post ?? 0)) / count;
  const leaves: DoorLeaf[] = [];
  for (let bank = 0; bank < count; bank++) {
    const centre = (span + (profile.post ?? 0)) * (bank + 0.5 - count / 2);
    const half = span / 2 - 0.004;
    for (const side of single ? [d.hinge ?? -1] : [-1, 1]) {
      // Asymmetric pairs meet off centre. Keep the jamb fixed and carry
      // the actual width through to the moving edge and its swept collision.
      const width = single
        ? 2 * half
        : half - 0.003 - side * (profile.meeting ?? 0);
      const x = centre + side * half;
      const group = make(side, width, bank);
      const depth = profile.depth ?? 0;
      group.position.set(x, 0, depth);
      pivot.add(group);
      leaves.push([group, side, { width, bank, depth }]);
    }
  }
  return leaves;
}
