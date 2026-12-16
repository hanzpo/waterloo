import type { Build } from "./build.ts";
import * as T from "three";
import { canvas, textures as t } from "./build.ts";
import {
  seats,
  tier,
  nosing,
  wing,
  halfAisle,
  sweep,
  rise,
  rowEnd,
} from "./davis-lecture-floor.ts";

// The upper landing is level with row one. Each writing edge follows
// the arc of a tread. The side aisles terminate at the tapered walls.
export function lectureSteps(b: Build) {
  const rows = [
    [0, 0, true],
    ...seats.map((_, r) => [nosing(r + 1, 0), tier(r), false]),
    [18.26, tier(seats.length), true],
  ];
  const slice = (station: number, flat: boolean | number) => {
    const point = (v: number): [number, number] => [
      station + (flat ? 0 : sweep(v)),
      v,
    ];
    const lip = wing(station + (flat ? 0 : sweep(9.24))) - 0.051;
    return [
      -lip,
      -8.214,
      -6.681,
      -5.243,
      -3.848,
      -2.374,
      -halfAisle,
      halfAisle,
      2.374,
      3.848,
      5.243,
      6.681,
      8.214,
      lip,
    ].map(point);
  };
  let edge = slice(0, true);
  for (const [row, [station, y, flat]] of rows.slice(1).entries()) {
    const next = slice(station as number, flat);
    for (let j = 0; j < next.length - 1; j++) {
      const strip = [edge[j], edge[j + 1], next[j + 1], next[j]];
      b.face(
        strip.map(([x, z]) => [x, y, z]) as number[][],
        t.broadloom,
        strip,
      );
      if (!flat)
        b.wall(next[j + 1], next[j], (y as number) - rise, rise, t.broadloom);
    }
    edge = next;
    if (flat) continue;
    const xx = (station as number) - 0.014;
    b.box(
      xx,
      (y as number) + 0.004,
      0,
      0.037,
      0.009,
      halfAisle * 2 - 0.091,
      0xb9b7b1,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      (station as number) + 0.008,
      (y as number) - 0.082,
      0,
      0.022,
      0.095,
      0.235,
      0x171c1f,
    );
    b.box(
      (station as number) + 0.022,
      (y as number) - 0.082,
      0,
      0.009,
      0.028,
      0.152,
      0xe1e9ff,
      0,
      0,
      0,
      t.sidelight,
    );
    for (const side of [-1, 1]) {
      const z = side * (rowEnd(row) + 0.476);
      const x = nosing(row + 1, z);
      b.box(
        x + 0.016,
        (y as number) - 0.082,
        z,
        0.038,
        0.086,
        0.214,
        0x171c1f,
        Math.atan(-0.044 * z),
      );
      b.box(
        x + 0.041,
        (y as number) - 0.082,
        z,
        0.016,
        0.025,
        0.132,
        0xe1ecfb,
        Math.atan(-0.044 * z),
        0,
        0,
        t.sidelight,
      );
    }
  }
}

const steel = 0x5b5e60;
const points: number[] = [],
  index: number[] = [],
  uv: number[] = [];
function chair() {
  // Front lip, two different radii across the foam, folded return,
  // and a shorter, concave polypropylene back. The blue back has
  // horizontal moulded ribs, visible from the room entrance.
  const sections = [
    [0.543, 0.372, 0.19, 0.024],
    [0.537, 0.423, 0.208, 0.078],
    [0.473, 0.446, 0.215, 0.177],
    [0.202, 0.439, 0.221, 0.258],
    [0.148, 0.427, 0.211, 0.294],
    [0.152, 0.486, 0.21, 0.316],
    [0.144, 0.678, 0.214, 0.461],
    [0.106, 0.837, 0.215, 0.824],
    [0.103, 0.86, 0.186, 0.947],
    [0.078, 0.855, 0.181, 0.965],
  ];
  for (const [i, [x, y, w, v]] of sections.entries()) {
    for (const s of [-1, 0, 1]) {
      points.push(
        x + (i > 4 ? 0.029 : 0) * s * s,
        y + (i < 5 ? 0.012 : 0) * s * s,
        w * s,
      );
      uv.push((s + 1) * 0.5, v);
    }
    if (i)
      for (const k of [0, 1]) {
        const j = 3 * (i - 1) + k;
        index.push(j, j + 3, j + 1, j + 1, j + 3, j + 4);
      }
  }
  // One cantilever tube connects each cushion to the fixed desk pedestal.
  const j = points.length / 3;
  for (const [x, y] of [
    [0.315, 0.427],
    [0.315, 0.221],
    [0.691, 0.119],
  ])
    for (const [dy, z] of [
      [0, 0.022],
      [-0.027, -0.022],
      [0.027, -0.022],
    ]) {
      points.push(x + (y > 0.15 ? dy : 0), y + (y > 0.15 ? 0 : dy), z);
      uv.push(0.15, 0.989);
    }
  for (const start of [j, j + 3])
    for (let i = 0; i < 3; i++) {
      const a = start + i,
        b = start + ((i + 1) % 3);
      index.push(a, b, b + 3, b + 3, a + 3, a);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const chairMesh = chair();
let upholstery: T.MeshStandardMaterial;
function seatMaterial() {
  if (upholstery) return upholstery;
  const map = canvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#303238";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#405e83";
    ctx.fillRect(0, 4, w, 85);
    for (let i = 0; i < 7; i++) {
      const y = 30 + 7 * i;
      ctx.fillStyle = "#1e344f";
      ctx.fillRect(3, y, 122, 4);
      ctx.fillStyle = "#58779b";
      ctx.fillRect(4, y + 4, 120, 1);
    }
    ctx.fillStyle = "#61666f";
    ctx.fillRect(0, 0, w, 4);
    ctx.fillStyle = "#1f2225";
    ctx.fillRect(0, 89, w, 8);
  });
  upholstery = new T.MeshStandardMaterial({
    map,
    roughness: 0.69,
    side: T.DoubleSide,
  });
  return upholstery;
}

const laminate = new T.MeshStandardMaterial({
  color: 0xcccac8,
  roughness: 0.47,
  side: T.DoubleSide,
});
const seal = new T.MeshStandardMaterial({
  color: 0x767473,
  side: T.DoubleSide,
});
const pedestal = new T.CylinderGeometry(0.028, 0.034, 0.732, 6, 1, true);
export function teachingBanks(b: Build) {
  const finish = seatMaterial();
  for (const [row, count] of seats.entries()) {
    const y = tier(row);
    for (const side of [-1, 1]) {
      const p = (i: number, depth = 0): [number, number] => {
        const v = side * (halfAisle + 0.756 * i);
        return [nosing(row, v) + depth, v];
      };
      for (let i = 0; i < count; i++) {
        const [x, z] = p(i + 0.5);
        const a = Math.atan(0.044 * side * (Math.abs(z) - halfAisle));
        b.shape(chairMesh, x, y, z, 1, 1, 1, 0xffffff, a, 0, 0, finish);
        const [u, v] = p(i + 0.5, 0.696);
        b.shape(pedestal, u, y + 0.366, v, 1, 1, 1, steel, 0, 0, 0, t.zinc);
      }
      // Use a continuous curved worktop with a contrasting lipped edge.
      for (let i = 0; i < count; i += 2) {
        const j = Math.min(i + 2, count);
        const corners = [p(i, 0.543), p(j, 0.543), p(j, 0.914), p(i, 0.914)];
        if (side < 0) corners.reverse();
        b.face(
          corners.map(([x, z]) => [x, y + 0.757, z]),
          laminate,
          corners,
        );
        b.wall(p(i, 0.543), p(j, 0.543), y + 0.714, 0.043, seal);
        b.wall(p(j, 0.914), p(i, 0.914), y + 0.714, 0.043, seal);
      }
      for (const i of [0, count])
        b.wall(p(i, 0.543), p(i, 0.914), y + 0.714, 0.043, seal);
    }
  }
}
