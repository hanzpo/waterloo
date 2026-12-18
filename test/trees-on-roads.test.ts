import type { Material, Mesh } from "three";
import assert from "node:assert/strict";
import test from "node:test";
import { Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.ts";
import type { WallEdge } from "../src/motion.ts";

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

// The building models plant their own trees: "<code> • ash" trunks under
// "<code> • foliage" crowns. A trunk is a narrow upright part of the bark.
function modelTrunks(meshes: Mesh[]) {
  const surface = (mesh: Mesh) => String(mesh.userData.surface ?? "");
  const crowns = new Set(
    meshes.map(surface).filter((name) => name.endsWith(" • foliage")),
  );
  const out: number[][] = [];
  const v = new Vector3();
  for (const mesh of meshes) {
    const name = surface(mesh);
    if (
      !name.endsWith(" • ash") ||
      !crowns.has(name.replace(/ash$/, "foliage"))
    )
      continue;
    const { attributes, index } = mesh.geometry;
    const points: number[][] = [];
    for (let i = 0; i < attributes.position.count; i++) {
      v.fromBufferAttribute(attributes.position, i).applyMatrix4(
        mesh.matrixWorld,
      );
      points.push([v.x, v.y, v.z]);
    }
    const parent = points.map((_, i) => i);
    const find = (a: number): number =>
      parent[a] === a ? a : (parent[a] = find(parent[a]));
    const order = index ? index.array : points.map((_, i) => i);
    for (let i = 0; i + 2 < order.length; i += 3) {
      const c = find(order[i + 2]);
      parent[find(order[i])] = c;
      parent[find(order[i + 1])] = c;
    }
    const parts = new Map<number, number[][]>();
    for (const [i, point] of points.entries()) {
      const list = parts.get(find(i)) ?? [];
      list.push(point);
      parts.set(find(i), list);
    }
    for (const part of parts.values()) {
      const xs = part.map((p) => p[0]),
        ys = part.map((p) => p[1]),
        zs = part.map((p) => p[2]);
      const base = Math.min(...ys);
      if (
        Math.max(...xs) - Math.min(...xs) > 1.2 ||
        Math.max(...zs) - Math.min(...zs) > 1.2 ||
        Math.max(...ys) - base < 1
      )
        continue;
      const foot = part.filter((p) => p[1] < base + 0.3);
      out.push([
        foot.reduce((s, p) => s + p[0], 0) / foot.length,
        foot.reduce((s, p) => s + p[2], 0) / foot.length,
        base,
      ]);
    }
  }
  return out;
}

const scene = (async () => {
  const { world, trees: planted } = await offlineWorld({
    cityArea: [-1e5, -1e5, 1e5, 1e5],
    withTrees: true,
    withBuildings: true,
  });
  world.group.updateMatrixWorld(true);
  const meshes: Mesh[] = [];
  world.group.traverse((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh && !(mesh as { isInstancedMesh?: boolean }).isInstancedMesh)
      meshes.push(mesh);
  });
  // Model parts at trunk height by 0.5 m cell, to tell a post at a trunk
  // from a lost one.
  const bark = new Map<string, number[][]>();
  const v = new Vector3();
  for (const mesh of meshes) {
    const name = String(mesh.userData.surface ?? "");
    if (!name || name.endsWith(" • foliage")) continue;
    const position = mesh.geometry.attributes.position;
    const used = mesh.geometry.index
      ? new Set(mesh.geometry.index.array)
      : Array.from({ length: position.count }, (_, i) => i);
    for (const i of used) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      const k = Math.floor(v.x * 2) + "," + Math.floor(v.z * 2);
      const list = bark.get(k) ?? [];
      list.push([v.x, v.y, v.z]);
      bark.set(k, list);
    }
  }
  const trunk = (x: number, z: number, ground: number) => {
    for (let i = Math.floor(x * 2) - 1; i <= Math.floor(x * 2) + 1; i++)
      for (let j = Math.floor(z * 2) - 1; j <= Math.floor(z * 2) + 1; j++)
        for (const [u, y, w] of bark.get(i + "," + j) ?? [])
          if (
            Math.hypot(u - x, w - z) < 0.35 &&
            y > ground + 1.2 &&
            y < ground + 6
          )
            return true;
    return false;
  };
  const posts = new Set<WallEdge>();
  for (const edges of world.walls.cells.values())
    for (const edge of edges)
      if (!edge.dx && !edge.dz && edge.r === 0.107 && edge.lowY === -0.65)
        posts.add(edge);
  return { meshes, planted, trunks: modelTrunks(meshes), posts, trunk };
})();

// The wall files of the models hold a thin post for each trunk. A post
// with no trunk left is an invisible wall.
test("every trunk post has a tree", async () => {
  const { posts, trunk } = await scene;
  const lost = [...posts]
    .filter(({ x, z, lowY }) => !trunk(x, z, lowY + 0.65))
    .map(({ x, z }) => `${x.toFixed(1)},${z.toFixed(1)}`);
  assert.deepEqual(
    lost,
    [],
    `${lost.length} posts stand where no tree is: ${lost.join(" ")}`,
  );
});

test("no tree stands on a road or a car park", async () => {
  const { meshes, planted, trunks, posts } = await scene;
  const trees = [
    ...planted,
    ...trunks,
    ...[...posts].map(({ x, z }) => [x, z]),
  ];
  // The models share the landscape maps, even for mulch and tree grilles,
  // so their surfaces count by name.
  const paved = (m: Material | undefined, mesh: Mesh) =>
    mesh.userData.surface
      ? /\b(road|drive|asphalt|blacktop|parking|parkade|apron)\b|stripe|traffic|priority/i.test(
          String(mesh.userData.surface),
        )
      : /asphalt/.test(
          (m as { map?: { name: string } } | undefined)?.map?.name ?? "",
        );
  const asphalt = new Map<string, number[][]>();
  for (const mesh of meshes)
    triangles(mesh, (t, material) => {
      if (!paved(material, mesh)) return;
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
  // Only the ground counts, not a roof or a crown above the trunk.
  const ceiling = new Map<number[], number>();
  for (const tree of trees) {
    const [x, z, base] = tree;
    let road = -Infinity;
    for (const t of asphalt.get(key(x, z)) ?? [])
      road = Math.max(road, height(t, x, z) ?? -Infinity);
    if (road === -Infinity || (base !== undefined && base > road + 0.5))
      continue;
    ceiling.set(tree, base === undefined ? road + 3 : base + 0.25);
  }
  const suspects = [...ceiling.keys()];
  // A tree in an island or a median stands on the surface above the paving.
  const top = new Map<number[], [number, boolean, string]>();
  const near = new Set(suspects.map(([x, z]) => key(x, z)));
  for (const mesh of meshes) {
    if (/ • (ash|foliage)$/.test(String(mesh.userData.surface ?? ""))) continue;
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
        if (
          y !== undefined &&
          y < ceiling.get(tree)! &&
          (!best || y > best[0] + 0.004)
        )
          top.set(tree, [
            y,
            paved(material, mesh),
            String(mesh.userData.surface ?? mesh.parent?.name ?? ""),
          ]);
      }
    });
  }
  const found = suspects
    .filter((tree) => top.get(tree)?.[1])
    .map(
      (tree) =>
        `${tree[0].toFixed(1)},${tree[1].toFixed(1)} ${top.get(tree)![2]}`,
    );
  assert.deepEqual(
    found,
    [],
    `${found.length} trees stand on asphalt:\n${[...new Set(found)].join("\n")}`,
  );
});
