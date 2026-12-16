import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial, RepeatWrapping } from "three";
import { canvas, textures as t } from "./build.ts";
import { axes, floorWalls } from "./plan.ts";

// Spring orthophoto, checked against the Rez-One photos looking back
// at both 250 and 256. The gateway is in line with the stair landings.
export const playCourt = axes(673.827, 15.761, 0.028);
const floor = 8.454;
const metal = 0x27292b;
function surface(b: Build) {
  const lines = canvas(384, 768, (g) => {
    g.scale(384 / 16.58, 768 / 30.487);
    g.translate(8.29, 15.2435);
    g.fillStyle = "#8b8784";
    g.fillRect(-8.29, -15.25, 16.58, 30.5);
    g.strokeStyle = "#e7e2d6";
    g.lineWidth = 0.065;
    g.strokeRect(-7.487, -14.137, 14.974, 28.274);
    g.beginPath();
    g.moveTo(-7.487, 0);
    g.lineTo(7.487, 0);
    g.stroke();
    for (const s of [-1, 1]) {
      g.save();
      g.scale(1, s);
      g.fillStyle = "#a14f41";
      g.fillRect(-1.885, 8.43, 3.77, 5.675);
      g.strokeRect(-1.885, 8.43, 3.77, 5.675);
      g.beginPath();
      g.moveTo(-6.682, 14.11);
      g.lineTo(-6.682, 12.519);
      g.arc(0, 12.519, 6.682, Math.PI, 2 * Math.PI);
      g.lineTo(6.682, 14.11);
      g.stroke();
      g.beginPath();
      g.arc(0, 8.43, 1.87, Math.PI, 2 * Math.PI);
      g.stroke();
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.arc(0, 8.43, 1.87, i * 0.449 + 0.038, i * 0.449 + 0.275);
        g.stroke();
      }
      for (const x of [-2, 1.885])
        for (const z of [9.284, 10.21, 11.211, 12.156])
          g.strokeRect(x, z, 0.12, 0.037);
      g.restore();
    }
  });
  const coat = new MeshStandardMaterial({
    map: lines,
    roughness: 0.89,
    normalMap: t.path.normalMap,
  });
  // One pair of triangles carries all the paint and marks.
  const corners = [
    [-8.29, -15.2435],
    [-8.29, 15.2435],
    [8.29, 15.2435],
    [8.29, -15.2435],
  ];
  b.face(
    corners.map(([u, v]) => {
      const [x, z] = playCourt.point(u, v);
      return [x, floor, z];
    }),
    coat,
    [
      [0, 1],
      [0, 0],
      [1, 0],
      [1, 1],
    ],
  );
}
function pickets() {
  const m = canvas(128, 64, (g) => {
    g.fillStyle = "#26262b";
    for (let i = 0; i < 8; i++) g.fillRect(i * 16 + 7, 0, 2.8, 64);
  });
  m.wrapS = m.wrapT = RepeatWrapping;
  return new MeshStandardMaterial({
    map: m,
    alphaTest: 0.41,
    side: DoubleSide,
    metalness: 0.27,
    roughness: 0.55,
  });
}
export function squareCourt(b: Build) {
  const f = playCourt,
    h = floor;
  const walls = floorWalls(b.walls.below(h + 3.7), f);
  const rails = floorWalls(b.walls.below(h + 2.35), f);
  const part = (
    u: number,
    y: number,
    v: number,
    w: number,
    tall: number,
    d: number,
    c = metal,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = f.point(u, v);
    b.box(x, h + y, z, w, tall, d, c, f.angle, 0, 0, m);
  };
  const at = (u: number, y: number, v: number): [number, number, number] => {
    const [x, z] = f.point(u, v);
    return [x, h + y, z];
  };
  part(0, -0.116, 0, 16.67, 0.21, 30.581, 0xb8b2a8, t.stone);
  surface(b);
  const fence = pickets();
  function side(a: number[], c: number[]) {
    rails.add(a, c, 0.043);
    const run = Math.hypot(c[0] - a[0], c[1] - a[1]),
      bays = Math.ceil(run / 2.84);
    const [x, z] = a,
      [u, v] = c;
    const A = f.point(x, z),
      C = f.point(u, v);
    b.wall(A, C, h + 0.114, 2.212, fence);
    for (const y of [0.115, 2.163, 2.327])
      b.line(A, C, h + y, 0.044, 0.053, metal, t.zinc);
    for (let i = 0; i < bays; i++)
      part(
        x + ((u - x) * i) / bays,
        1.104,
        z + ((v - z) * i) / bays,
        0.086,
        2.528,
        0.086,
      );
  }
  const l = 8.724,
    r = 15.739;
  const perimeter = [
    [-l, -1.219],
    [-l, -r],
    [l, -r],
    [l, r],
    [-l, r],
    [-l, 1.219],
  ];
  for (let i = 1; i < perimeter.length; i++)
    side(perimeter[i - 1], perimeter[i]);
  part(-l, 1.104, 1.219, 0.086, 2.528, 0.086);
  for (const s of [-1, 1]) {
    const v = s * (r + 0.143);
    part(0, 1.796, v, 0.204, 3.791, 0.24);
    walls.rect(0, v, 0.236, 0.273);
    b.tube(at(0, 3.562, v), at(0, 3.46, 13.257 * s), 0.103, metal);
    for (const j of [-1, 1])
      b.tube(
        at(0, 3.481, s * 14.854),
        at(j * 0.705, 3.163, s * 13.271),
        0.047,
        metal,
      );
    for (const x of [-0.932, 0.932])
      part(x, 3.501, s * 13.25, 0.071, 1.109, 0.089);
    for (const y of [2.969, 4.043]) part(0, y, s * 13.25, 1.887, 0.063, 0.089);
    for (const x of [-0.31, 0.31])
      part(x, 3.283, s * 13.21, 0.038, 0.456, 0.044, 0xcccccc);
    for (const y of [3.073, 3.493])
      part(0, y, s * 13.21, 0.623, 0.038, 0.039, 0xcccccc);
    part(0, 3.027, s * 13.118, 0.168, 0.093, 0.312, 0xc74b2d);
    let last!: [number, number, number];
    for (let i = 0; i <= 16; i++) {
      const a = (i * Math.PI) / 8;
      const tip = at(
        0.229 * Math.cos(a),
        3.053,
        s * 12.812 + 0.229 * Math.sin(a),
      );
      if (last) b.tube(last, tip, 0.024, 0xbd3e23);
      last = tip;
    }
  }
}
