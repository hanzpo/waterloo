import type { SceneMesh } from "./types.ts";
import type { Texture } from "three";
import { NoColorSpace } from "three";
import { texture, textures } from "./build.ts";

// These two maps are used on the stone wall behind the projection screens.
// Don't load them until the public rooms actually stream in.
let fieldstone: Texture, relief: Texture;
const timber = new Set([
  "United • ash slats",
  "United • mahogany",
  "United • reception wood",
  "United • oak",
  "United • cedar",
  "United • coffee oak",
  "United • warm ash",
]);
export function unitedFinish(o: SceneMesh, name: string) {
  if (name === "United • Waterloo fieldstone") {
    fieldstone ??= texture("art/rock_wall_15-Diffuse");
    relief ??= texture("art/rock_wall_15-nor_gl");
    relief.colorSpace = NoColorSpace;
    o.material.map = fieldstone;
    o.material.normalMap = relief;
    o.material.normalScale.setScalar(0.53);
    o.material.color.setRGB(1.32, 1.39, 1.46);
  } else if (timber.has(name)) {
    const wood = textures.wood.clone();
    wood.color.copy(o.material.color).multiplyScalar(3.64);
    wood.normalScale.setScalar(0.088);
    o.material = wood;
  } else if (name === "Buff precast pavement") {
    const path = textures.pebbled.clone();
    path.normalScale.setScalar(0.17);
    path.color.setRGB(1.27, 1.18, 1.056);
    o.material = path;
  } else if (name === "United • planting soil") {
    const mulch = textures.humus.clone();
    mulch.normalScale.setScalar(0.43);
    mulch.color.setRGB(0.73, 0.65, 0.56);
    o.material = mulch;
  } else if (name === "CGR foyer terrazzo") {
    const floor = textures.terrazzo.clone();
    floor.color.setRGB(1.67, 1.78, 1.71);
    floor.roughness = 0.57;
    o.material = floor;
  } else if (name === "United • worktop") {
    const granite = textures.quartz.clone();
    granite.color.setRGB(1.04, 0.97, 0.91);
    granite.normalScale.setScalar(0.07);
    o.material = granite;
  }
}
