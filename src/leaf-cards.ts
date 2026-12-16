import type { MeshStandardMaterial, Texture } from "three";
import { DoubleSide, SRGBColorSpace } from "three";
import { loadTexture } from "./image-texture.ts";
import { materialPath } from "./render-budget.ts";
import { leafKinds } from "./distant-mesh.ts";

const maps = new Map<number, Texture>();

// Share the exact mask and cutoff across close models, distant views and shadows.
export function maskLeaves(material: MeshStandardMaterial, kind: number) {
  const bed = kind === leafKinds.bed;
  if (!maps.has(kind)) {
    const map = loadTexture(
      materialPath(bed ? "art/Hagey-bed" : "art/LAZ-ficus"),
    );
    map.colorSpace = SRGBColorSpace;
    map.flipY = false;
    map.anisotropy = 4;
    maps.set(kind, map);
  }
  material.map = maps.get(kind)!;
  material.alphaTest = bed ? 0.347 : 0.47;
  material.side = DoubleSide;
  return material;
}
