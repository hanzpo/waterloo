import type { Build } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./cif-walls.ts";
import { cifCardio, cifStrength } from "./cif-kit.ts";
import { outlets } from "./directory.ts";

export function icefield(b: Build) {
  planWalls(b.walls, layers);
  const [store] = outlets.CIF;
  b.actions.push({
    building: "CIF",
    store,
    name: "Order at " + store.name,
    x: -92.212,
    z: -599.36,
    y: 4.8,
    face: Math.PI / 2 + 0.163,
  });

  const wall = b.walls.between(4.58, 6.33);
  for (const { u, v, angle, width, depth, y } of [
    ...cifCardio,
    ...cifStrength,
  ]) {
    if (!width) continue;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const at = (x: number, z: number): [number, number] => [
      u + c * x + s * z,
      v - s * x + c * z,
    ];
    const w = 0.48 * width,
      d = 0.48 * depth;
    for (const side of [-1, 1]) {
      wall.add(at(w * side, -d), at(w * side, d), 0.013, false);
      wall.add(at(-w, d * side), at(w, d * side), 0.013, false);
    }
    b.contact(u, v, width + 0.82, depth + 0.74, y + 0.009, angle);
  }
}
