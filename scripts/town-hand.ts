// Mark the ground that modelled places already use, in 2 m cells, so that
// scripts/town leaves them alone. Run it after the hand-made scene changes.
import { writeFileSync } from "node:fs";
import { Matrix4, Vector3 } from "three";
import type { Material, Object3D } from "three";
import type { SceneMesh } from "../src/types.ts";
import { cityExtent } from "../src/city-extent.ts";
import { groundY } from "../src/ground-height.ts";
import { offlineWorld } from "./offline-world.ts";

const size = 2;
const { world, textures } = await offlineWorld({
  withBuildings: true,
  withTown: false,
  cityArea: cityExtent,
});
world.group.updateMatrixWorld(true);

// The tiles share a few materials for all that is generated.
const uses = new Map<Material, number>();
const tiles = world.group.children.filter((o) => /^City -?\d/.test(o.name));
for (const tile of tiles)
  for (const material of new Set(
    (tile.children as SceneMesh[])
      .filter((o) => o.isMesh)
      .map((o) => o.material),
  ))
    uses.set(material, (uses.get(material) ?? 0) + 1);
const shared = new Set(
  [...uses].filter(([, n]) => n > 30).map(([material]) => material),
);
console.log(tiles.length, "tiles,", shared.size, "shared materials");

const [x0, z0, x1, z1] = cityExtent;
const wide = Math.ceil((x1 - x0) / size),
  deep = Math.ceil((z1 - z0) / size);
const grid = new Uint8Array(wide * deep);
const v = [new Vector3(), new Vector3(), new Vector3()],
  m = new Matrix4();
function mark() {
  const [a, b, c] = v;
  const l = Math.min(a.x, b.x, c.x),
    r = Math.max(a.x, b.x, c.x),
    s = Math.min(a.z, b.z, c.z),
    t = Math.max(a.z, b.z, c.z);
  if (r < x0 || l >= x1 || t < z0 || s >= z1) return;
  const low = Math.min(a.y, b.y, c.y),
    high = Math.max(a.y, b.y, c.y);
  const ground = groundY((l + r) / 2, (s + t) / 2);
  if (high < ground - 0.4 || low > ground + 5) return;
  // Bit 2 is ground: a broad face that lies on it. Bit 1 is any other object.
  const area = Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z));
  const bit =
    high - low < 0.12 && Math.abs(low - ground) < 0.3 && area > 0.6 ? 2 : 1;
  const steps = Math.ceil(
    Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (size * 0.7),
  );
  for (let i = 0; i <= steps; i++)
    for (let j = 0; j <= steps - i; j++) {
      const u = i / steps || 0,
        w = j / steps || 0;
      const x = a.x + (b.x - a.x) * u + (c.x - a.x) * w,
        z = a.z + (b.z - a.z) * u + (c.z - a.z) * w;
      const p = Math.floor((x - x0) / size),
        q = Math.floor((z - z0) / size);
      if (p >= 0 && q >= 0 && p < wide && q < deep) grid[p + q * wide] |= bit;
    }
}
function visit(o: Object3D) {
  if (o.name === "City outskirts") return;
  const mesh = o as SceneMesh;
  const at = mesh.isMesh && mesh.geometry?.attributes.position;
  if (at && !shared.has(mesh.material) && mesh.material !== textures.grass) {
    const { index } = mesh.geometry;
    const n = index ? index.count : at.count;
    for (let k = 0; k < (mesh.isInstancedMesh ? mesh.count! : 1); k++) {
      m.copy(o.matrixWorld);
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt!(k, m);
        m.premultiply(o.matrixWorld);
      }
      for (let i = 0; i + 2 < n; i += 3) {
        for (let j = 0; j < 3; j++)
          v[j]
            .fromBufferAttribute(at, index ? index.getX(i + j) : i + j)
            .applyMatrix4(m);
        mark();
      }
    }
  }
  for (const child of o.children) visit(child);
}
visit(world.group);
writeFileSync(".refs/town/hand.bin", grid);
writeFileSync(
  ".refs/town/hand.json",
  JSON.stringify({ x: x0, z: z0, wide, deep, size }),
);
console.log(
  grid.reduce((a, b) => a + +(b > 0), 0) * size * size,
  "m2 belong to modelled places",
);
