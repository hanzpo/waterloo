import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial, Texture } from "three";
import { texture } from "./build.ts";

let atlas: Texture;
export function bridgeportFinish(
  o: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  const key = name.slice("Bridgeport • ".length);
  o.material.color.set(0xffffff);
  if (key === "printing" || key === "storefront") {
    atlas ??= texture("art/Bridgeport");
    atlas.flipY = false;
    o.material.map = atlas;
    if (key === "storefront") {
      o.material.envMap = textures.glass.envMap;
      o.material.envMapIntensity = 0.74;
      o.material.metalness = 0.29;
      o.material.roughness = 0.22;
    } else o.material.roughness = 0.51;
  } else if (key === "light") {
    o.material.emissive.set(0xfff8ea);
    o.material.emissiveIntensity = 1.324;
  } else if (key === "film") {
    o.material = textures.atrium.clone();
    o.material.opacity = 0.38;
    o.material.envMapIntensity = 0.9;
  } else if (textures[key]) {
    o.material = textures[key].clone();
    o.material.vertexColors = true;
  }
}
