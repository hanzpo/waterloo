import type { Material, Mesh } from "three";
import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.ts";

const cell = 8;
const key = (x: number, z: number) =>
  Math.floor(x / cell) + "," + Math.floor(z / cell);

function triangles(
  mesh: Mesh,
  visit: (t: number[], material: Material | undefined) => void,
) {
  const materials = [mesh.material].flat();
  const { index, attributes, groups } = mesh.geometry;
  const position = attributes.position;
  const count = index ? index.count : position.count;
  const v = new Vector3();
  for (const group of groups.length
    ? groups
    : [{ start: 0, count, materialIndex: 0 }]) {
    const material = materials[group.materialIndex ?? 0];
    const end = Math.min(count, group.start + group.count);
    for (let i = group.start; i + 2 < end; i += 3) {
      const t: number[] = [];
      for (let k = 0; k < 3; k++) {
        v.fromBufferAttribute(position, index ? index.getX(i + k) : i + k);
        v.applyMatrix4(mesh.matrixWorld);
        t.push(v.x, v.y, v.z);
      }
      visit(t, material);
    }
  }
}

// The height of a triangle above a point of the plan, if it covers it.
function height(t: number[], x: number, z: number) {
  const area = (t[3] - t[0]) * (t[8] - t[2]) - (t[5] - t[2]) * (t[6] - t[0]);
  if (Math.abs(area) < 1e-9) return;
  const a = ((t[3] - x) * (t[8] - z) - (t[5] - z) * (t[6] - x)) / area,
    b = ((t[6] - x) * (t[2] - z) - (t[8] - z) * (t[0] - x)) / area,
    c = 1 - a - b;
  if (a < 0 || b < 0 || c < 0) return;
  return a * t[1] + b * t[4] + c * t[7];
}

test("no tree stands on a road or a car park", async () => {
  const { world, trees } = await offlineWorld({
    cityArea: [-1e5, -1e5, 1e5, 1e5],
    withTrees: true,
  });
  world.group.updateMatrixWorld(true);
  const meshes: Mesh[] = [];
  world.group.traverse((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh && !(mesh as { isInstancedMesh?: boolean }).isInstancedMesh)
      meshes.push(mesh);
  });
  const paved = (m: Material | undefined) =>
    /asphalt/.test(
      (m as { map?: { name: string } } | undefined)?.map?.name ?? "",
    );
  const asphalt = new Map<string, number[][]>();
  for (const mesh of meshes)
    triangles(mesh, (t, material) => {
      if (!paved(material)) return;
      const x0 = Math.min(t[0], t[3], t[6]),
        x1 = Math.max(t[0], t[3], t[6]),
        z0 = Math.min(t[2], t[5], t[8]),
        z1 = Math.max(t[2], t[5], t[8]);
      for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++)
        for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) {
          const k = i + "," + j;
          const list = asphalt.get(k) ?? [];
          list.push(t);
          asphalt.set(k, list);
        }
    });
  const suspects = trees.filter(([x, z]) =>
    asphalt.get(key(x, z))?.some((t) => height(t, x, z) !== undefined),
  );
  // A tree in an island or a median stands on the surface above the paving.
  const top = new Map<number[], [number, boolean]>();
  const near = new Set(suspects.map(([x, z]) => key(x, z)));
  for (const mesh of meshes)
    triangles(mesh, (t, material) => {
      const x0 = Math.min(t[0], t[3], t[6]),
        x1 = Math.max(t[0], t[3], t[6]),
        z0 = Math.min(t[2], t[5], t[8]),
        z1 = Math.max(t[2], t[5], t[8]);
      if (x1 - x0 < 50 * cell && z1 - z0 < 50 * cell) {
        let close = false;
        for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++)
          for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++)
            close ||= near.has(i + "," + j);
        if (!close) return;
      }
      for (const tree of suspects) {
        const [x, z] = tree;
        if (x < x0 || x > x1 || z < z0 || z > z1) continue;
        const y = height(t, x, z);
        const best = top.get(tree);
        if (y !== undefined && (!best || y > best[0] + 0.004))
          top.set(tree, [y, paved(material)]);
      }
    });
  const found = suspects
    .filter((tree) => top.get(tree)?.[1])
    .map(([x, z]) => `${x.toFixed(1)},${z.toFixed(1)}`);
  assert.deepEqual(
    found,
    [],
    `${found.length} trees stand on asphalt: ${found.join(" ")}`,
  );
});
