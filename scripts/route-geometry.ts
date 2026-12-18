// Test the actual packed walls and fittings as well as the movement
// colliders. Keep a small spatial index for each building. Looking up
// two short rays should not require traversing the entire campus.
import type { SceneMesh } from "../src/types.ts";
import type {
  BufferGeometry,
  Intersection,
  MeshStandardMaterial,
  Object3D,
  Raycaster,
} from "three";
import { Box3, Matrix4, Mesh, Vector3 } from "three";

interface Entry {
  proxy: Mesh;
  bounds: Box3;
  start: number;
  count: number;
}

export function indexRoutes(world: Object3D) {
  const cache = new Map<Object3D | undefined, Map<number, Entry[]>>();
  const cell = (x: number) => Math.floor(x / 6);
  const scratch = new Vector3(),
    m = new Matrix4();
  function build(group: Object3D) {
    const cells = new Map<number, Entry[]>();
    function insert(mesh: SceneMesh, matrix: Matrix4) {
      const { geometry, material } = mesh;
      const n = geometry.index?.count ?? geometry.attributes.position.count;
      const pos = geometry.attributes.position;
      const proxy = new Mesh(geometry, material);
      proxy.matrixWorld.copy(matrix);
      const page = 192;
      // The exporter keeps nearby faces adjacent. Bounding small contiguous
      // ranges also accelerates a large shell made from one draw call.
      for (let start = 0; start < n; start += page) {
        const count = Math.min(page, n - start);
        let bounds: Box3;
        if (n <= page) {
          if (!geometry.boundingBox) geometry.computeBoundingBox();
          bounds = geometry.boundingBox!.clone().applyMatrix4(matrix);
        } else {
          bounds = new Box3();
          for (let i = start; i < start + count; i++) {
            scratch.fromBufferAttribute(pos, geometry.index?.getX(i) ?? i);
            bounds.expandByPoint(scratch.applyMatrix4(matrix));
          }
        }
        const entry = { proxy, bounds, start, count };
        for (let x = cell(bounds.min.x); x <= cell(bounds.max.x); x++) {
          for (let z = cell(bounds.min.z); z <= cell(bounds.max.z); z++) {
            const key = x * 65536 + z;
            if (!cells.has(key)) cells.set(key, []);
            cells.get(key)!.push(entry);
          }
        }
      }
    }
    group.traverse((o) => {
      if (!o.isMesh || o.userData.drawOnly || o.userData.range) return;
      if (!o.isInstancedMesh) return insert(o, o.matrixWorld);
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt!(i, m);
        insert(o, m.premultiply(o.matrixWorld));
      }
    });
    return cells;
  }
  world.updateMatrixWorld(true);
  return (groups: (Object3D | undefined)[] | Object3D[], ray: Raycaster) => {
    const { origin, direction } = ray.ray;
    const end = scratch.copy(origin).addScaledVector(direction, ray.far);
    const x0 = cell(Math.min(origin.x, end.x)),
      x1 = cell(Math.max(origin.x, end.x));
    const z0 = cell(Math.min(origin.z, end.z)),
      z1 = cell(Math.max(origin.z, end.z));
    const hits: Intersection<Mesh<BufferGeometry, MeshStandardMaterial>>[] = [];
    for (const group of groups) {
      if (!cache.has(group)) cache.set(group, build(group!));
      const cells = cache.get(group)!;
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++) {
          const entries = cells.get(x * 65536 + z);
          if (!entries) continue;
          for (const { proxy, bounds, start, count } of entries) {
            if (
              bounds.distanceToPoint(origin) > ray.far + 0.001 ||
              !ray.ray.intersectsBox(bounds)
            )
              continue;
            const g = proxy.geometry,
              before = { ...g.drawRange };
            try {
              g.setDrawRange(start, count);
              proxy.raycast(ray, hits);
            } finally {
              g.setDrawRange(before.start, before.count);
            }
            if (hits.length) return hits[0];
          }
        }
    }
    return undefined;
  };
}
