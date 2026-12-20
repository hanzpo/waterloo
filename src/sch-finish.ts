import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
import type { SceneMesh } from "./types.ts";
import { catalogue } from "./bookcase.ts";
import { texture } from "./build.ts";

const surfaces: Record<
  string,
  [string, number, number, number, number, number]
> = {
  "South • Ironspot": ["ironspot", 0.924, 0.738, 0.711, 0.354, 0.873],
  "South • prefinished fascia": ["pebbled", 4.421, 4.95, 5.572, 0.051, 0.686],
  "South • exposed aggregate": ["pebbled", 2.11, 2.394, 2.69, 0.346, 0.807],
  "South • red quarry": ["terrazzo", 1.13, 0.622, 0.451, 0.045, 0.351],
  "South • contract vinyl": ["terrazzo", 2.137, 2.486, 2.946, 0.026, 0.361],
  "South • white vinyl": ["terrazzo", 2.617, 3.396, 4.251, 0.013, 0.366],
  "South • limestone": ["terrazzo", 1.964, 2.221, 2.571, 0.041, 0.343],
  "South • cedar seat": ["wood", 1.36, 1.102, 0.764, 0.24, 0.476],
  "South • birch ply": ["wood", 1.77, 2.09, 2.082, 0.137, 0.491],
  "South • table grain": ["wood", 1.129, 1.24, 1.341, 0.098, 0.508],
  "South • maple strip": ["wood", 1.784, 1.965, 1.737, 0.072, 0.41],
  "South • grey check": ["broadloom", 0.506, 0.542, 0.57, 0.111, 0.886],
  "South • walnut": ["wood", 0.853, 0.814, 0.836, 0.145, 0.537],
  "South • membrane": ["pebbled", 1.064, 1.274, 1.49, 0.432, 0.811],
  "South • felt cap": ["pebbled", 3.723, 4.112, 4.686, 0.126, 0.787],
};

export function finishSouthHall(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  // The serving wells and the refrigerated case share a single 4 × 4
  // texture sheet. The metal rims and glass stay separate for reflections.
  if (name === "South • chilled trays") {
    mesh.material.color.set(0xffffff);
    mesh.material.map = texture("art/south-side");
    mesh.material.map.flipY = false;
    return;
  }
  if (name === "South • course bindings") {
    mesh.material = catalogue();
    return;
  }
  if (
    /^South • (marl grey|navy drill|natural cotton|fleece|crimson jersey|chambray)$/.test(
      name,
    )
  ) {
    const cloth = textures.broadloom.clone();
    cloth.name = name;
    cloth.color.copy(mesh.material.color).multiplyScalar(2.74);
    cloth.normalScale.setScalar(0.071);
    mesh.material = cloth;
    return;
  }
  const surface = surfaces[name];
  if (!surface) return;
  const [sample, r, g, b, normal, roughness] = surface;
  const finish = textures[sample].clone();
  finish.name = name;
  finish.color.setRGB(r, g, b);
  finish.normalScale.setScalar(normal);
  finish.roughness = roughness;
  if (name === "South • red quarry") {
    finish.onBeforeCompile = own("quarry");
  }
  if (name === "South • prefinished fascia") {
    // Painted concrete retains the fine aggregate under the finish.
    finish.onBeforeCompile = own("fascia");
  }
  mesh.material = finish;
}
