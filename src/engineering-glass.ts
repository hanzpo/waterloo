import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
// The frit is printed on flat insulated glass. Keep sky and grazing
// reflections continuous between triangles of different ink density.
export function printedGlass(material: MeshStandardMaterial) {
  const densities: Record<string, number[]> = {
    "Ceramic • salt": [0xe7e9e6, 0.27],
    "Ceramic • frost": [0xd7dcd9, 0.31],
    "Ceramic • pearl": [0xb5c0c3, 0.36],
    "Ceramic • shadow": [0x92a5af, 0.43],
  };
  const [tint, metal] = densities[material.name];
  material.color.set(tint);
  material.roughness = 0.163;
  material.metalness = metal;
  material.envMapIntensity = 1.192;
  material.onBeforeCompile = own("printedGlass");
}
