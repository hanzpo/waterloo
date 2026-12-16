import type { Build } from "./build.ts";
import * as T from "three";
import { PI, textures as t } from "./build.ts";

// The rose and its lever are one casting in the renderer. A half-turn
// around the spindle gives the other hand without negative-scale normals.
function latchSet(far: boolean) {
  const points: number[] = [],
    indices: number[] = [];
  const n = far ? 3 : 5;
  function ring(i: number, x: number, y: number, z: number) {
    const j = (points.length / 3) % n;
    points.push(x, y, z);
    if (!i) return;
    const a = (i - 1) * n + j,
      b = (i - 1) * n + ((j + 1) % n);
    indices.push(a, b, a + n, b, b + n, a + n);
  }
  if (far) {
    // At 10–14 metres the bar is only a few pixels across. Keep its
    // projection off the door, its horizontal run and its turned end.
    const section = [
      [-0.009, -0.012],
      [0.011, 0],
      [-0.009, 0.012],
    ];
    for (const [r, y] of section) ring(0, r, y, 0.006);
    for (const [r, y] of section) ring(1, r, y, 0.064 - r);
    for (const [r, y] of section) ring(2, 0.122 - r, y, 0.064 - r);
    for (const [r, y] of section) ring(3, 0.122 - r, y, 0.034);
  } else {
    const profile = [
      [0, 0, 0],
      [0, 0.048, 0],
      [0.008, 0.058, PI / 4],
      [0.018, 0.064, PI / 2],
      [0.102, 0.064, PI / 2],
      [0.116, 0.058, 0.75 * PI],
      [0.122, 0.047, PI],
      [0.122, 0.034, PI],
    ];
    for (const [i, [x, z, a]] of profile.entries()) {
      for (let j = 0; j < n; j++) {
        const angle = (2 * PI * j) / n,
          r = 0.012 * Math.cos(angle);
        ring(
          i,
          x + r * Math.cos(a),
          0.013 * Math.sin(angle),
          z - r * Math.sin(a),
        );
      }
    }
  }
  // Duplicate the cut end so the rolled edge retains its own normals.
  const end = points.length / 3;
  points.push(...points.slice(-3 * n));
  for (let i = 1; i < n - 1; i++) indices.push(end, end + i, end + i + 1);

  // The rear face of the rose is buried in the door. The distant
  // profile keeps the front disc flush with the shank.
  const sides = far ? 6 : 9;
  function disc(z: number) {
    const first = points.length / 3;
    for (let j = 0; j < sides; j++) {
      const angle = (2 * PI * j) / sides;
      points.push(
        0.035 * Math.sin(angle),
        -(far ? 0.0328 : 0.035) * Math.cos(angle),
        z,
      );
    }
    return first;
  }
  if (!far) {
    const base = disc(-0.006);
    disc(0.006);
    for (let j = 0; j < sides; j++) {
      const a = base + j,
        b = base + ((j + 1) % sides);
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  const front = disc(0.006);
  for (let i = 1; i < sides - 1; i++)
    indices.push(front, front + i, front + i + 1);

  const g = new T.BufferGeometry();
  g.name = far ? "Office lever distant" : "Office lever";
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const leverMesh = latchSet(false);
leverMesh.userData.furnitureLod = latchSet(true);
export function handle(
  b: Build,
  x: number,
  y: number,
  z: number,
  angle: number,
  hand: number,
  metal = 0xb8b4ab,
) {
  b.shape(
    leverMesh,
    x,
    y,
    z,
    1,
    1,
    1,
    metal,
    angle,
    0,
    hand > 0 ? 0 : PI,
    t.zinc,
  );
}

// A sealed, non-public room front. x,z lie at the finished wall face.
// Leave a real clear gap of width × height in the surrounding wall.
// Doors providing passage use hingedLeaves and their own collision.
export interface Opts {
  width?: number;
  hand?: number;
  paint?: number;
  frame?: number;
  inset?: number;
  kick?: boolean;
  height?: number;
  exit?: boolean;
  metal?: number;
  finish?: T.MeshStandardMaterial;
  room?: string;
}

export function roomFront(
  b: Build,
  x: number,
  z: number,
  angle: number,
  opts: Opts = {},
) {
  const {
    width = 1.013,
    height = 2.159,
    inset = 0.092,
    hand = -1,
    paint = 0x174264,
    metal = 0xaba99f,
    frame = 0x314555,
    kick = true,
    exit = false,
    room,
    finish = t.painted,
  } = opts;
  const left = Math.cos(angle),
    front = Math.sin(angle);
  const at = (u: number, d: number): [number, number] => [
    x + left * u + front * d,
    z - front * u + left * d,
  ];
  const box = (
    u: number,
    y: number,
    d: number,
    w: number,
    h: number,
    f: number,
    c: number,
    m?: T.MeshStandardMaterial,
  ) => {
    const [a, v] = at(u, d);
    b.box(a, y, v, w, h, f, c, angle, 0, 0, m);
  };
  const inside = width - 0.101;
  const leaf = inside - 0.011;
  const top = height - 0.062;
  // The stop and the surrounding cavity provide the two shadow lines.
  for (const side of [-1, 1]) {
    box(
      (side * (width - 0.05)) / 2,
      height / 2,
      -inset / 2,
      0.05,
      height,
      inset + 0.051,
      frame,
      t.painted,
    );
    box(
      (side * (width - 0.098)) / 2,
      (top + 0.004) / 2,
      0.004,
      0.011,
      top - 0.004,
      0.019,
      frame,
      t.painted,
    );
  }
  box(
    0,
    height - 0.027,
    -inset / 2,
    inside,
    0.054,
    inset + 0.052,
    frame,
    t.painted,
  );
  box(0, top / 2, -inset - 0.048, inside + 0.017, top + 0.013, 0.031, 0x151819);
  box(0, top / 2 + 0.007, -inset, leaf, top - 0.015, 0.047, paint, finish);
  if (kick)
    box(0, 0.123, 0.027 - inset, leaf - 0.023, 0.194, 0.009, metal, t.zinc);
  if (exit) {
    box(0, 0.996, 0.062 - inset, leaf - 0.109, 0.078, 0.076, 0x494947, t.zinc);
    box(
      hand * 0.012,
      0.996,
      0.103 - inset,
      leaf - 0.206,
      0.049,
      0.018,
      metal,
      t.zinc,
    );
  } else {
    const [a, v] = at(-hand * (leaf / 2 - 0.089), 0.029 - inset);
    handle(b, a, 0.988, v, angle, hand, metal);
  }
  if (room) {
    const [a, v] = at(-hand * (width / 2 + 0.217), 1e-2);
    b.sign(a, 1.512, v, 0.303, 0.123, angle, room, "#19232e");
  }
  return { at, leaf, top };
}
