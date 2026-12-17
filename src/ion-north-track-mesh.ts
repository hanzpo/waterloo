import type { NorthLine } from "./ion-north-route.ts";
import type { Vector3 } from "three";
import type { World } from "./world.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  Uint8BufferAttribute,
} from "three";

// Keep short spans of both running lines in the same draw. Sleepers,
// fittings and droppers disappear before the rail and pole silhouettes do.
export function trackMesh(world: Pick<World, "group">) {
  const color = new Color();
  const material = new MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.14,
    roughness: 0.66,
    polygonOffset: true,
    polygonOffsetUnits: -10,
  });
  const groups = new Map<
    number,
    {
      positions: number[];
      colors: number[];
      index: number[];
      detail: boolean;
    }
  >();
  function quad(
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    tint: number,
    detail = false,
  ) {
    const key =
      Math.floor(a[0] / 128) * 128 + Math.floor(a[2] / 128) * 2 + +detail;
    if (!groups.has(key))
      groups.set(key, { positions: [], colors: [], index: [], detail });
    const { positions, colors, index } = groups.get(key)!;
    const start = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    index.push(start, start + 1, start + 2, start, start + 2, start + 3);
    color.setHex(tint);
    const r = Math.round(color.r * 255);
    const g = Math.round(color.g * 255);
    const v = Math.round(color.b * 255);
    for (let j = 0; j < 4; j++) colors.push(r, g, v);
  }
  function finish() {
    for (const { positions, colors, index, detail } of groups.values()) {
      const geometry = new BufferGeometry();
      geometry.setAttribute(
        "position",
        new Float32BufferAttribute(positions, 3),
      );
      geometry.setAttribute("color", new Uint8BufferAttribute(colors, 3, true));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const mesh = new Mesh(geometry, material);
      mesh.name = detail
        ? "ION sleepers and fittings"
        : "Waterloo Spur and Northfield guideway";
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      const { center, radius } = geometry.boundingSphere!;
      mesh.userData.center = center;
      mesh.userData.range = (detail ? 119 : 365) + radius;
      world.group.add(mesh);
    }
    groups.clear();
  }
  return { quad, finish };
}

export interface RailSection {
  d: number;
  p: Vector3;
  x: number;
  z: number;
  at(r: number, h: number, along?: number): [number, number, number];
  end: number;
  // Distances from the centres of the two stations, once measured.
  rt: number;
  nf: number;
}

export function railSection(line: NorthLine, d: number) {
  const p = line.sample(d);
  const delta = line.sample(d + 0.14).sub(line.sample(d === 0 ? 0 : d - 0.14));
  const span = Math.hypot(delta.x, delta.z);
  const x = delta.z / span;
  const z = -delta.x / span;
  return {
    d,
    p,
    x,
    z,
    at: (r: number, h: number, along = 0): [number, number, number] => [
      p.x + x * r - z * along,
      p.y + h + (delta.y * along) / span,
      p.z + z * r + x * along,
    ],
  } as RailSection;
}

export function nearest(
  line: NorthLine,
  x: number,
  z: number,
  lo = line.king,
  hi = 0,
) {
  for (let i = 0; i < 24; i++) {
    const d = (lo! + hi) / 2;
    const p = line.sample(d);
    const q = line.sample(d + 0.1);
    if ((q.x - p.x) * (x - p.x) + (q.z - p.z) * (z - p.z) > 0) lo = d;
    else hi = d;
  }
  return (lo! + hi) / 2;
}
