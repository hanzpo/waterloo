import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial, Texture } from "three";
import { texture } from "./build.ts";

let signs: Texture, frames: Texture;

export function finishCaroline(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  const m = mesh.material;
  if (name === "Caroline • printed") {
    m.map = signs ??= texture("art/caroline-signs");
    m.map.flipY = false;
  } else if (name === "Caroline • frames") {
    m.map = frames ??= texture("art/caroline-windows");
    m.map.flipY = false;
    m.metalness = 0.123;
    m.roughness = 0.453;
    m.envMapIntensity = 0.91;
  } else if (
    name === "Caroline • Waterloo stock" ||
    name === "Caroline • carved return"
  ) {
    const brick = (mesh.material = textures.buff.clone());
    brick.normalScale.setScalar(0.291);
    brick.color.setRGB(1.21, 1.25, 1.26);
    if (name === "Caroline • carved return") brick.color.multiplyScalar(0.81);
  } else if (name === "Caroline • limestone" || name === "Caroline • render") {
    const facing = (mesh.material = textures.pebbled.clone());
    if (name === "Caroline • limestone") facing.color.setRGB(1.31, 1.27, 1.189);
    else facing.color.setRGB(1.629, 1.354, 1.19);
    facing.normalScale.setScalar(0.094);
  } else if (name === "Caroline • oak") {
    const wood = (mesh.material = textures.wood.clone());
    wood.color.setRGB(1.27, 0.997, 0.773);
    wood.normalScale.setScalar(0.208);
  }
}
