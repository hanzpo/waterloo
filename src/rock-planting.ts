import type { Material } from "three";
import type { SceneMesh } from "./types.ts";
import type { Campus } from "./types.ts";
import type { Build } from "./build.ts";
import {
  Matrix4,
  BufferGeometry,
  Float32BufferAttribute,
  OctahedronGeometry,
} from "three";
import { textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { courtSurface, gardenGrade as grade } from "./rock-court-grade.ts";
import { chemistryGrade } from "./chemistry-grade.ts";
import { environmentPines, rootedPines } from "./environment-planting.ts";
import { linkPlanters, wheelStands } from "./rock-court-dressing.ts";

// The mature conifers have exposed trunks and short lower stubs. Raise
// just their needle crowns. Keep all three anchored by the bark mesh and
// keep the same tree batches and shadow / footprint registrations.
const pines = [
  [79.698, -43.602, 2, 0.624, -0.52, 4.293],
  [81.237, -43.885, 2, 0.576, 0.617, 4.766],
  [82.921, -41.187, 2, 0.582, 1.883, 4.018],
];
const crowns = [...pines, ...environmentPines];
export function pineCrown(m: Matrix4, mesh: SceneMesh) {
  if (mesh.material.name !== "spruce_needles_lod2") return mesh.matrixWorld;
  const tree = crowns.find(
    ([x, z]) => x === m.elements[12] && z === m.elements[14],
  );
  if (!tree) return mesh.matrixWorld;
  const lift = tree[5] / tree[3];
  return new Matrix4()
    .makeScale(1, 1 - lift / 20.122, 1)
    .setPosition(0, lift, 0)
    .multiply(mesh.matrixWorld);
}

const grove = [
  [74.813, -49.696, 0, 0.737, 2.184],
  [78.573, -49.199, 0, 0.702, -1.639],
  [79.621, -47.658, 1, 0.682, 0.75],
  [76.451, -46.01, 1, 0.744, -0.314],
  ...rootedPines(pines),
  [80.771, -39.13, 0, 0.697, -1.568],
  [76.796, -38.969, 0, 0.794, 0.464],
  [83.427, -34.368, 1, 0.646, 1.5],
  [85.172, -30.152, 0, 0.676, 0.343],
  [92.141, -32.551, 0, 0.627, -1.635],
  [91.517, -27.966, 1, 0.688, 1.742],
];

// A horizontal tree shadow would hang in the air on the lip of the bed.
// Project the contact mask onto the same clipped triangles as the mulch.
export function groveContact(
  b: Build,
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  a = 0,
) {
  if (x < 67 || z >= -25.529) {
    b.contact(x, z, w, d, y, a);
    return;
  }
  // At the survey limit fade each unrotated tree mask before the crossing.
  if (a === 0) d = Math.min(d, 2 * (-25.53 - z));
  const { point, local } = axes(x, z, a);
  const left = -w / 2,
    right = w / 2;
  const north = -d / 2,
    south = d / 2;
  courtSurface.draw(
    {
      face(
        vertices: number[][],
        mat: Material,
        ring: number[][],
        idx: number[],
      ) {
        b.face(
          vertices,
          mat,
          ring.map(([u, v]): [number, number] => {
            const [p, q] = local(u, v);
            return [0.5 + p / w, 0.5 + q / d];
          }),
          idx,
        );
      },
    },
    [
      point(left, north),
      point(right, north),
      point(right, south),
      point(left, south),
    ],
    t.contact,
    [],
    0.028,
  );
}

function shadow(b: Build, x: number, z: number, r: number) {
  groveContact(b, x, z, 2 * r, 2 * r, 0.028);
}

// Fieldstones at the two path bends, distinct from the numbered specimen
// collection. The facets continue below grade on the downhill side.
function fieldstone(
  b: Build,
  x: number,
  z: number,
  a: number,
  rim: number[][],
  crown: number[],
) {
  const point = axes(x, z, a).point,
    y = grade(x, z)!;
  const at = ([u, v, h]: number[]): [number, number, number] => {
    const [p, q] = point(u, v);
    return [p, y + h, q];
  };
  const top = at(crown);
  for (const [i, p] of rim.entries()) {
    const q = rim[(i + 1) % rim.length];
    const lower = ([u, v]: number[]) => at([u * 1.25, v * 1.12, -0.41]);
    b.face([at(p), at(q), top], t.pebbled, [p, q, crown], [0, 2, 1]);
    b.face([at(p), at(q), lower(q), lower(p)], t.pebbled, [
      [p[0], p[1]],
      [q[0], q[1]],
      [q[0] + 0.124, q[1] + 0.451],
      [p[0] + 0.112, p[1] + 0.416],
    ]);
  }
  const bounds = b.walls.between(y - 0.492, y + 0.565);
  bounds.add(point(-0.276, 0), point(0.293, 0), 0.233, false).top = crown[2];
  shadow(b, x, z, 0.86);
}

export function gardenPlanting(b: Build, data: Campus) {
  data.trees.push(...grove);
  for (const [x, z, , , angle, crown] of pines) {
    for (let j = 0; j < 4; j++) {
      const a = angle + 2.33 * j,
        s = Math.sin(a),
        c = Math.cos(a);
      const y = grade(x, z)! + crown - 1.529 + j * 0.448;
      const d = 0.357 + 0.093 * j;
      b.tube([x, y, z], [x + s * d, y + 0.152, z + c * d], 0.048, 0x6d5140);
    }
  }
  for (const [x, z, , size] of grove) shadow(b, x, z, 2.731 * size);
  fieldstone(
    b,
    84.682,
    -41.955,
    -0.412,
    [
      [-0.434, 0.04, 0.176],
      [-0.323, -0.228, 0.271],
      [-0.205, -0.246, 0.343],
      [0.286, -0.16, 0.258],
      [0.493, 0.005, 0.064],
      [0.329, 0.242, 0.15],
      [0.028, 0.273, 0.293],
      [-0.332, 0.161, 0.239],
    ],
    [-0.137, 0.046, 0.468],
  );
  fieldstone(
    b,
    90.815,
    -34.278,
    -1.105,
    [
      [-0.481, 0.014, 0.251],
      [-0.338, -0.207, 0.325],
      [0.023, -0.25, 0.287],
      [0.354, -0.147, 0.231],
      [0.405, 0.174, 0.241],
      [0.151, 0.231, 0.184],
      [-0.291, 0.17, 0.178],
    ],
    [-0.241, -0.038, 0.391],
  );
}

function cycles(b: Build) {
  const metal = 0x7c8182;
  for (const [x, z, a, count] of wheelStands) {
    const { point } = axes(x, z, a);
    const d = (count - 1) * 0.39;
    const at = (u: number, v: number, h: number): [number, number, number] => {
      const [p, q] = point(u, v);
      // The east stand straddles the court and the ESC paving. Its far
      // posts need the next survey's height as well as the shared edge.
      return [p, chemistryGrade(p, q)! + h, q];
    };
    const rail = (
      u: number,
      v: number,
      h: number,
      p: number,
      q: number,
      k: number,
      r = 0.029,
    ) => {
      b.tube(at(u, v, h), at(p, q, k), r, metal);
    };
    for (const side of [-1, 1]) {
      rail(
        -d - 0.208,
        0.346 * side,
        0.048,
        d + 0.208,
        0.346 * side,
        0.048,
        0.036,
      );
      const u = side * (d + 0.163);
      rail(u, -0.395, 0.051, u, 0.395, 0.051, 0.035);
      rail(u, -0.346, 0.048, u, 0, 0.561);
      rail(u, 0.346, 0.048, u, 0, 0.561);
    }
    rail(-d - 0.178, 0, 0.557, d + 0.178, 0, 0.557, 0.036);
    for (let j = 0; j < count; j++) {
      const u = 0.78 * j - d;
      for (const s of [-1, 1])
        rail(u + 0.066 * s, 0.344, 0.062, u + 0.066 * s, 0, 0.545, 0.021);
    }
    b.walls
      .between(-3.42, 0.97)
      .add(point(-d, 0.226), point(d, 0.226), 0.417, false).top = 0.983;
  }
}

// Two basket planters sit on the asphalt edge under the link. Hazel
// supplies the mass of foliage. Short, folded green leaves trail over
// the concrete rim and a cluster of flowers catches the light on top.
function planters(b: Build) {
  const leaf = new BufferGeometry();
  leaf.setAttribute(
    "position",
    new Float32BufferAttribute(
      [
        0, 0, -0.5, 0.49, -0.19, -0.162, 0.414, -0.053, 0.232, 0, 0.007, 0.5,
        -0.414, -0.053, 0.232, -0.49, -0.19, -0.162, 0, 0.106, -0.034,
      ],
      3,
    ),
  );
  const idx: number[] = [];
  for (let i = 0; i < 6; i++) idx.push(i, 6, (i + 1) % 6);
  leaf.setIndex(idx);
  leaf.computeVertexNormals();
  const bloom = new OctahedronGeometry(0.5);
  const foliage = [0x263e29, 0x38582d, 0x514c32, 0x2d5738, 0x476437];
  const flowers = [0xe5224f, 0xff4967, 0xe7354a, 0xcf3063, 0xfb3665];
  for (const [x, z] of linkPlanters) {
    const bottom = grade(x, z)!;
    b.pole(x, bottom + 0.206, z, 1.124, 0.583, 0x848178);
    b.pole(x, bottom + 0.464, z, 1.239, 0.084, 0xada798);
    b.pole(x, bottom + 0.506, z, 1.132, 0.024, 0x3a281b);
    shadow(b, x, z, 1.126);
    for (let i = 0; i < 224; i++) {
      const a = i * 2.3999 + x,
        c = Math.cos(a),
        s = Math.sin(a),
        f = i / 224;
      const r = 0.691 * Math.pow(f, 0.183);
      const h =
        bottom +
        0.788 -
        0.154 * f -
        0.492 * Math.pow(f, 3) +
        0.061 * Math.sin(i * 2.713);
      b.shape(
        leaf,
        x + r * s,
        h,
        z + r * c,
        0.155,
        0.139,
        0.272,
        foliage[i % 5],
        a + 0.27 * Math.sin(i),
        0.342 + f * 0.993,
        0.09,
      );
      if (i < 96 && i % 2 === 0) {
        for (let j = 0; j < 4; j++) {
          const p = a + j * 1.571;
          const d = 0.031;
          b.shape(
            bloom,
            x + 0.779 * r * s + d * Math.sin(p),
            h + 0.118,
            z + 0.779 * r * c + d * Math.cos(p),
            0.085,
            0.041,
            0.078,
            flowers[(i + j) % 5],
            p,
            -0.391,
            0.031,
          );
        }
      }
    }
    b.walls
      .between(bottom - 0.24, bottom + 0.891)
      .add([x, z], [x, z], 0.599, false).top = 0.716;
  }
  // Build's instancing batches both planters together, also on mobile.
}

function serviceCovers(b: Build) {
  const rust = 0x504943;
  for (const [x, z, w] of [
    [95.596, -43.602, 0.526],
    [93.834, -41.949, 0.344],
  ]) {
    const tile = (
      left: number,
      right: number,
      front: number,
      back: number,
      h: number,
      colour: number,
    ) => {
      const [a, c] = [x + (left + right) / 2, z + (front + back) / 2];
      const roll = Math.atan(
        (grade(x + right, c)! - grade(x + left, c)!) / (right - left),
      );
      const pitch = -Math.atan(
        (grade(a, z + back)! - grade(a, z + front)!) / (back - front),
      );
      b.box(
        a,
        grade(a, c)! + h,
        c,
        right - left,
        0.009,
        back - front,
        colour,
        0,
        pitch,
        roll,
        t.zinc,
      );
    };
    const k = w / 2;
    tile(-k, k, -k, k, 0.025, rust);
    tile(0.022 - k, k - 0.022, 0.022 - k, k - 0.022, 0.03, 0x1e1f1e);
    for (let i = 1; i <= 6; i++) {
      const p = ((i - 3.5) * (w - 0.035)) / 6;
      tile(p - 0.009, p + 0.009, 0.01 - k, k - 0.01, 0.037, 0x64625a);
    }
    for (const p of [-0.141, 0, 0.141])
      tile(
        0.009 - k,
        k - 0.009,
        p * w * 2 - 0.01,
        p * w * 2 + 0.01,
        0.038,
        0x69675f,
      );
  }
  const x = 95.067,
    z = -39.002;
  const y = grade(x, z)!;
  const pitch = -Math.atan((grade(x, z + 0.3)! - grade(x, z - 0.3)!) / 0.6);
  const roll = Math.atan((grade(x + 0.3, z)! - grade(x - 0.3, z)!) / 0.6);
  b.pole(x, y + 0.022, z, 0.578, 0.016, rust, 0, pitch, roll, t.zinc);
  b.pole(x, y + 0.029, z, 0.494, 0.009, 0x6d5a4c, 0, pitch, roll, t.zinc);
}

export function streetFurniture(b: Build) {
  cycles(b);
  planters(b);
  serviceCovers(b);
}
